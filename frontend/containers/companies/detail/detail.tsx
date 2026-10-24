"use client";

import React from "react";

import { useParams } from "next/navigation";

import { CustomPropertyEditor } from "@/components/common/custom-property-editor";
import { LabelValue } from "@/components/common/label-value";
import SearchableSelectPanel, {
  SelectPanenlOption,
} from "@/components/common/searchable-select-panel";
import { Text } from "@/components/common/text";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import {
  ACCOUNT_STATUS_LIST,
  ACCOUNT_TIER_LIST,
  TARGET_SEGMENT_LIST,
} from "@/constants/crm";
import ActivitiesTab from "@/containers/deals/activities/activities-tab";
import { useCompanyDetail } from "@/hooks/containers/companies/useCompanyDetail";
import { useCompanyUpdateApi } from "@/hooks/http-api/companies/useCompanyUpdateApi";
import { formatDateAndTime } from "@/utils/date";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PhoneCall, Sparkles, CalendarDays, Loader2, Globe, Linkedin, Twitter, Github } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogCallModal } from "@/components/modals/log-call-modal";
import { AgentPanel } from "@/components/agent/agent-panel";
import { MeetingsTab } from "@/components/calendar/meetings-tab";
import { useEnrichCompanyMutation } from "@/hooks/http-api/enrichment/useEnrichmentApi";

const CompanyDetail = () => {
  const params = useParams<{ id: string }>();
  const { data, isLoading } = useCompanyDetail();
  const { mutate: updateCompany } = useCompanyUpdateApi();
  const enrichCompanyMutation = useEnrichCompanyMutation();
  const [activeTab, setActiveTab] = React.useState<"activities" | "agent" | "meetings">("activities");
  const [isLogCallModalOpen, setIsLogCallModalOpen] = React.useState(false);

  const handleOwnerChange = (values: SelectPanenlOption[]) => {
    const owner = values[0];
    if (
      owner &&
      (typeof owner.value === "string" || typeof owner.value === "number")
    ) {
      updateCompany({ id: Number(params.id), ownerId: Number(owner.value) });
    }
  };

  if (isLoading) {
    return <Spinner variant="center" />;
  }

  if (!data) {
    return <div className="p-4">Company not found</div>;
  }

  const ownerOptions = data.owner
    ? [
        {
          label: `${data.owner.firstName} ${data.owner.lastName || ""}`,
          value: String(data.owner.id),
        },
      ]
    : [];
  const selectedOwner = data.owner
    ? [
        {
          label: `${data.owner.firstName} ${data.owner.lastName || ""}`,
          value: String(data.owner.id),
        },
      ]
    : [];

  const statusOptions = ACCOUNT_STATUS_LIST.map((s) => ({
    label: s.label,
    value: s.value,
  }));
  const selectedStatus = data.accountStatus
    ? [{ label: data.accountStatus, value: data.accountStatus }]
    : [];

  const tierOptions = ACCOUNT_TIER_LIST.map((t) => ({
    label: t.label,
    value: t.value,
  }));
  const selectedTier = data.accountTier
    ? [{ label: data.accountTier, value: data.accountTier }]
    : [];

  const segmentOptions = TARGET_SEGMENT_LIST.map((s) => ({
    label: s.label,
    value: s.value,
  }));
  const selectedSegment = data.targetSegment
    ? [{ label: data.targetSegment, value: data.targetSegment }]
    : [];

  return (
    <div className="w-full flex flex-col space-y-6">
      <div className="bg-pure-white p-6 rounded-[2px] border border-charcoal-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-charcoal-100">
          <div className="flex items-center gap-3.5">
            <Avatar className="size-12 rounded-lg border border-charcoal-200/80 bg-charcoal-50 shrink-0">
              <AvatarImage
                src={data.iconUrl || data.iconDarkUrl || undefined}
                alt={data.name}
                className="object-contain p-1"
              />
              <AvatarFallback className="rounded-lg bg-spruce-900/5 text-spruce-900 font-medium text-base">
                {data.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium tracking-wide uppercase text-spruce-600">
                  Organization Account
                </span>
                {data.enrichmentStatus && (
                  <span
                    className={cn(
                      "inline-flex items-center px-1.5 py-0.2 text-[10px] rounded font-medium",
                      data.enrichmentStatus === "COMPLETE"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : data.enrichmentStatus === "RUNNING"
                        ? "bg-blue-50 text-blue-700 border border-blue-200 animate-pulse"
                        : "bg-charcoal-mist text-spruce-700 border border-charcoal-200",
                    )}
                  >
                    {data.enrichmentStatus}
                  </span>
                )}
              </div>
              <h1 className="text-2xl lg:text-3xl font-normal tracking-tight text-spruce-950 font-display">
                {data.name}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-[2px] text-xs font-medium ${
                data.accountStatus === "Customer"
                  ? "bg-verdant-100/80 text-verdant-900 border border-verdant-300"
                  : data.accountStatus === "Nurture"
                    ? "bg-spruce-mist text-spruce-900 border border-spruce-200"
                    : "bg-charcoal-mist text-spruce-700 border border-charcoal-200"
              }`}
            >
              {data.accountStatus || "No status assigned"}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={enrichCompanyMutation.isPending}
              className="h-8 rounded-[6px] text-xs font-[475] border border-charcoal-200/90 hover:border-spruce-700/40 hover:bg-charcoal-mist/60 text-spruce-900 shadow-none flex items-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all"
              onClick={() => enrichCompanyMutation.mutate(Number(params.id))}
            >
              {enrichCompanyMutation.isPending ? (
                <Loader2 className="size-3.5 animate-spin text-spruce-700" />
              ) : (
                <Sparkles className="size-3.5 text-spruce-700" />
              )}
              {data.enrichmentStatus === "COMPLETE" ? "Re-enrich" : "Enrich"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-[6px] text-xs font-[475] border border-charcoal-200/90 hover:border-spruce-700/40 hover:bg-charcoal-mist/60 text-spruce-900 shadow-none flex items-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all"
              onClick={() => setIsLogCallModalOpen(true)}
            >
              <PhoneCall className="size-3.5 text-spruce-700" />
              Log Call
            </Button>
          </div>
        </div>
        <div className="flex">
          <div className="flex-1 mr-4">
            <div className="flex justify-between items-center mb-2">
              <Text weight="medium">Basic Information</Text>
            </div>
            <hr className="my-2" />
            <LabelValue
              label="Domain"
              value={data.domain || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Industry"
              value={data.industry || "--"}
              className="mb-2"
            />
            <LabelValue
              label="City"
              value={data.city || "--"}
              className="mb-2"
            />
            <LabelValue
              label="State"
              value={data.state || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Country"
              value={data.country || "--"}
              className="mb-2"
            />
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-center mb-2">
              <Text weight="medium">Account Strategy</Text>
            </div>
            <hr className="my-2" />
            <div className="mb-2">
              <Text size="sm" color="muted">
                Account Status
              </Text>
              <div className="mt-1">
                <SearchableSelectPanel
                  options={statusOptions}
                  selected={selectedStatus}
                  onSelectionChange={(vals) => {
                    const v = vals[0];
                    if (typeof v?.value === "string") {
                      updateCompany({
                        id: Number(params.id),
                        accountStatus: v.value,
                      });
                    }
                  }}
                  cardLayout={false}
                />
              </div>
            </div>
            <div className="mb-2">
              <Text size="sm" color="muted">
                Account Tier
              </Text>
              <div className="mt-1">
                <SearchableSelectPanel
                  options={tierOptions}
                  selected={selectedTier}
                  onSelectionChange={(vals) => {
                    const v = vals[0];
                    if (typeof v?.value === "string") {
                      updateCompany({
                        id: Number(params.id),
                        accountTier: v.value,
                      });
                    }
                  }}
                  cardLayout={false}
                />
              </div>
            </div>
            <div className="mb-2">
              <Text size="sm" color="muted">
                Target Segment
              </Text>
              <div className="mt-1">
                <SearchableSelectPanel
                  options={segmentOptions}
                  selected={selectedSegment}
                  onSelectionChange={(vals) => {
                    const v = vals[0];
                    if (typeof v?.value === "string") {
                      updateCompany({
                        id: Number(params.id),
                        targetSegment: v.value,
                      });
                    }
                  }}
                  cardLayout={false}
                />
              </div>
            </div>
            <LabelValue
              label="Employee Size"
              value={data.employeeSize || "--"}
              className="mb-2"
            />
            
            <LabelValue
              label="Strategic Logo"
              value={data.strategicLogo ? "Yes" : "No"}
              className="mb-2"
            />
          </div>
        </div>
        <hr className="my-4" />
        <div className="flex justify-between items-center mb-2">
          <Text weight="medium">Owner</Text>
        </div>
        <hr className="my-2" />
        <div className="mb-2">
          <Text size="sm" color="muted">
            Company Owner
          </Text>
          <div className="mt-1">
            <SearchableSelectPanel
              options={ownerOptions}
              selected={selectedOwner}
              onSelectionChange={handleOwnerChange}
              cardLayout={false}
            />
          </div>
        </div>
        <LabelValue
          label="Created On"
          value={data.createdAt ? formatDateAndTime(data.createdAt) : "--"}
          className="mb-2"
        />
      </div>
      <CustomPropertyEditor objectType="company" recordId={Number(params.id)} />
      
      <div className="bg-pure-white p-6 rounded-[2px] border border-charcoal-100">
        <div className="flex items-center gap-6 border-b border-charcoal-100 pb-3 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab("activities")}
            className={`text-sm font-semibold pb-1 border-b-2 transition-all cursor-pointer ${
              activeTab === "activities"
                ? "border-emerald-600 text-emerald-800"
                : "border-transparent text-spruce-mist hover:text-spruce-900"
            }`}
          >
            Activities & Timeline
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("agent")}
            className={`text-sm font-semibold pb-1 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === "agent"
                ? "border-emerald-600 text-emerald-800"
                : "border-transparent text-spruce-mist hover:text-spruce-900"
            }`}
          >
            <Sparkles className="size-4 text-emerald-600" />
            Agent Intelligence
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("meetings")}
            className={`text-sm font-semibold pb-1 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === "meetings"
                ? "border-emerald-600 text-emerald-800"
                : "border-transparent text-spruce-mist hover:text-spruce-900"
            }`}
          >
            <CalendarDays className="size-4 text-emerald-600" />
            Meetings
          </button>
        </div>

        {activeTab === "activities" && (
          <ActivitiesTab trackableType="Company" recordId={Number(params.id)} />
        )}
        {activeTab === "agent" && (
          <AgentPanel recordType="company" recordId={Number(params.id)} />
        )}
        {activeTab === "meetings" && (
          <MeetingsTab
            recordType="company"
            recordId={Number(params.id)}
            recipientName={data.name}
          />
        )}
      </div>

      <LogCallModal
        open={isLogCallModalOpen}
        onClose={() => setIsLogCallModalOpen(false)}
        defaultValues={{
          companyId: Number(params.id),
          companyName: data.name,
        }}
      />
    </div>
  );
};

export default CompanyDetail;
