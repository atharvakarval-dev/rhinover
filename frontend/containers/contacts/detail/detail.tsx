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
  CONTACT_STATUS_LIST,
  CONTACT_STATUS_BADGE_CLASS,
} from "@/constants/crm";
import ActivitiesTab from "@/containers/deals/activities/activities-tab";
import { useContactDetail } from "@/hooks/containers/contacts/useContactDetail";
import { useContactUpdateApi } from "@/hooks/http-api/contacts/useContactUpdateApi";
import { formatDateAndTime } from "@/utils/date";
import { cn } from "@/lib/utils";
import { NurtureEnrollmentModal } from "@/components/nurture/NurtureEnrollmentModal";
import { LogCallModal } from "@/components/modals/log-call-modal";
import { Button } from "@/components/ui/button";
import { PhoneCall, Sparkles, CalendarDays, Loader2, User } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AgentPanel } from "@/components/agent/agent-panel";
import { MeetingsTab } from "@/components/calendar/meetings-tab";
import { useEnrichContactMutation } from "@/hooks/http-api/enrichment/useEnrichmentApi";

const ContactDetail = () => {
  const params = useParams<{ id: string }>();
  const { data, isLoading } = useContactDetail();
  const { mutate: updateContact } = useContactUpdateApi();
  const enrichContactMutation = useEnrichContactMutation();
  const [activeTab, setActiveTab] = React.useState<"activities" | "agent" | "meetings">("activities");
  const [isNurtureModalOpen, setIsNurtureModalOpen] = React.useState(false);
  const [isLogCallModalOpen, setIsLogCallModalOpen] = React.useState(false);

  const handleStatusChange = (
  values: SelectPanenlOption[],
  ) => {
    const status = values[0];
    if (status && typeof status.value === "string") {
      updateContact({ id: Number(params.id), contactStatus: status.value });
    }
  };

  if (isLoading) {
    return <Spinner variant="center" />;
  }

  if (!data) {
    return <div className="p-4">Contact not found</div>;
  }

  const statusOptions = CONTACT_STATUS_LIST.map((s) => ({
    label: s.label,
    value: s.value,
  }));
  const selectedStatus = data.contactStatus
    ? [{ label: data.contactStatus, value: data.contactStatus }]
    : [];

  return (
    <div className="w-full flex flex-col space-y-6">
      <div className="bg-pure-white p-6 rounded-[2px] border border-charcoal-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-charcoal-100">
          <div className="flex items-center gap-3.5">
            <Avatar className="size-12 rounded-full border border-charcoal-200/80 bg-charcoal-50 shrink-0">
              <AvatarImage
                src={data.imageUrl || undefined}
                alt={`${data.firstName} ${data.lastName || ""}`}
              />
              <AvatarFallback className="rounded-full bg-spruce-900/5 text-spruce-900 font-medium text-base">
                {data.firstName.slice(0, 1).toUpperCase()}
                {(data.lastName || "").slice(0, 1).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium tracking-wide uppercase text-spruce-600">
                  Individual Stakeholder Record
                </span>
                {data.seniority && (
                  <span className="inline-flex items-center px-1.5 py-0.2 text-[10px] rounded font-medium bg-spruce-50 text-spruce-800 border border-spruce-200 uppercase">
                    {data.seniority}
                  </span>
                )}
                {data.function && (
                  <span className="inline-flex items-center px-1.5 py-0.2 text-[10px] rounded font-medium bg-charcoal-mist text-charcoal-800 border border-charcoal-200 capitalize">
                    {data.function}
                  </span>
                )}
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
                {data.firstName} {data.lastName || ""}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-[2px] text-xs font-medium ${data.contactStatus ? CONTACT_STATUS_BADGE_CLASS[data.contactStatus] : "bg-charcoal-mist text-spruce-700 border border-charcoal-200"}`}
            >
              {data.contactStatus || "No status assigned"}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={enrichContactMutation.isPending}
              className="h-8 rounded-[6px] text-xs font-[475] border border-charcoal-200/90 hover:border-spruce-700/40 hover:bg-charcoal-mist/60 text-spruce-900 shadow-none flex items-center gap-1.5 cursor-pointer active:scale-[0.98] transition-all"
              onClick={() => enrichContactMutation.mutate(Number(params.id))}
            >
              {enrichContactMutation.isPending ? (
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
            <Button
              variant="outline"
              size="sm"
              className="h-8 rounded-[6px] text-xs font-[475] border border-charcoal-200/90 hover:border-spruce-700/40 hover:bg-charcoal-mist/60 text-spruce-900 shadow-none cursor-pointer active:scale-[0.98] transition-all"
              onClick={() => setIsNurtureModalOpen(true)}
            >
              Enroll in Nurture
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
              label="Email"
              value={data.email || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Phone"
              value={data.contactNumber || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Job Title"
              value={data.jobTitle || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Department"
              value={data.department || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Company"
              value={data.companyName || "--"}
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
              <Text weight="medium">Lead Management</Text>
            </div>
            <hr className="my-2" />
            <div className="mb-2">
              <Text size="sm" color="muted">
                Status
              </Text>
              <div className="mt-1">
                <SearchableSelectPanel
                  options={statusOptions}
                  selected={selectedStatus}
                  onSelectionChange={handleStatusChange}
                  cardLayout={false}
                />
              </div>
            </div>
            <LabelValue
              label="Nurture Reason"
              value={data.nurtureReason || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Re-engagement Date"
              value={
                data.reEngagementDate
                  ? formatDateAndTime(data.reEngagementDate)
                  : "--"
              }
              className="mb-2"
            />
            <LabelValue
              label="Disqualification Reason"
              value={data.disqualificationReason || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Disqualification Notes"
              value={data.disqualificationNotes || "--"}
              className="mb-2"
            />
          </div>
        </div>
        <hr className="my-4" />
        <div className="flex">
          <div className="flex-1 mr-4">
            <div className="flex justify-between items-center mb-2">
              <Text weight="medium">Attribution</Text>
            </div>
            <hr className="my-2" />
            <LabelValue
              label="Original Source"
              value={data.originalSource || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Original Source Detail"
              value={data.originalSourceDetail || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Latest Source"
              value={data.latestSource || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Latest Source Detail"
              value={data.latestSourceDetail || "--"}
              className="mb-2"
            />
            <LabelValue
              label="First Touch Campaign"
              value={data.firstTouchCampaign || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Latest Touch Campaign"
              value={data.latestTouchCampaign || "--"}
              className="mb-2"
            />
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-center mb-2">
              <Text weight="medium">Activity Rollups</Text>
            </div>
            <hr className="my-2" />
            <LabelValue
              label="Marketing Touch Count"
              value={String(data.marketingTouchCount || 0)}
              className="mb-2"
            />
            <LabelValue
              label="Last Marketing Activity"
              value={data.lastMarketingActivityType || "--"}
              className="mb-2"
            />
            <LabelValue
              label="Last Marketing Activity Date"
              value={
                data.lastMarketingActivityDate
                  ? formatDateAndTime(data.lastMarketingActivityDate)
                  : "--"
              }
              className="mb-2"
            />
            <LabelValue
              label="Last Sales Activity Date"
              value={
                data.lastSalesActivityDate
                  ? formatDateAndTime(data.lastSalesActivityDate)
                  : "--"
              }
              className="mb-2"
            />
            <LabelValue
              label="Next Activity Date"
              value={
                data.nextActivityDate
                  ? formatDateAndTime(data.nextActivityDate)
                  : "--"
              }
              className="mb-2"
            />
          </div>
        </div>
        <hr className="my-4" />
        <div className="flex justify-between items-center mb-2">
          <Text weight="medium">Owner</Text>
        </div>
        <hr className="my-2" />
        <LabelValue
          label="Deal Owner"
          value={`${data.owner?.firstName} ${data.owner?.lastName || ""}`}
          className="mb-2"
        />
        <LabelValue
          label="Created On"
          value={data.createdAt ? formatDateAndTime(data.createdAt) : "--"}
          className="mb-2"
        />
      </div>
      <CustomPropertyEditor objectType="contact" recordId={Number(params.id)} />
      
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
          <ActivitiesTab trackableType="Contact" recordId={Number(params.id)} />
        )}
        {activeTab === "agent" && (
          <AgentPanel recordType="contact" recordId={Number(params.id)} />
        )}
        {activeTab === "meetings" && (
          <MeetingsTab
            recordType="contact"
            recordId={Number(params.id)}
            recipientEmail={data.email}
            recipientName={`${data.firstName} ${data.lastName || ""}`.trim()}
          />
        )}
      </div>
      
      <NurtureEnrollmentModal 
        isOpen={isNurtureModalOpen} 
        onClose={() => setIsNurtureModalOpen(false)} 
        contactId={Number(params.id)} 
        defaultName={`${data.firstName} ${data.lastName || ""}`.trim()} 
      />

      <LogCallModal
        open={isLogCallModalOpen}
        onClose={() => setIsLogCallModalOpen(false)}
        defaultValues={{
          contactId: Number(params.id),
          contactName: `${data.firstName} ${data.lastName || ""}`.trim(),
          phoneNumber: data.contactNumber,
        }}
      />
    </div>
  );
};

export default ContactDetail;
