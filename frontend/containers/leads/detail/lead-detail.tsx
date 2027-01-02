"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Mail,
  Phone,
  Globe,
  MapPin,
  Calendar,
  Flame,
  Sun,
  Snowflake,
  CheckCircle2,
  Edit,
  Trash2,
  User,
  Sparkles,
  ExternalLink,
  PhoneCall,
  MessageSquare,
} from "lucide-react";
import { toast } from "sonner";
import { WhatsAppChatTab } from "@/components/whatsapp/whatsapp-chat-tab";
import { AgentPanel } from "@/components/agent/agent-panel";
import { WebJourneyCard } from "@/components/leads/web-journey-card";

import { useLeadDetailApi } from "@/hooks/http-api/leads/useLeadDetailApi";
import { useLeadUpdateApi } from "@/hooks/http-api/leads/useLeadUpdateApi";
import { useLeadArchiveApi } from "@/hooks/http-api/leads/useLeadArchiveApi";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { useRecordVisit } from "@/hooks/components/common/useRecordVisit";
import { ConvertToDealModal } from "@/components/modals/convert-to-deal-modal";
import { LogCallModal } from "@/components/modals/log-call-modal";
import { LeadForm } from "@/components/forms/lead-form";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Container } from "@/components/common/container";
import { SlaBadge } from "@/components/common/sla-badge";
import { CustomPropertyEditor } from "@/components/common/custom-property-editor";
import { useTelephony } from "@/context/telephony-context";
import {
  LeadStatus,
  LeadTemperature,
} from "@/services/leads/ileads-service";

export const LeadDetail: React.FC = () => {
  const params = useParams();
  const router = useRouter();
  const leadId = Number(params?.id);
  useRecordVisit('lead', leadId);

  const [convertModalOpen, setConvertModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [logCallOpen, setLogCallOpen] = useState(false);
  const [confirmArchiveOpen, setConfirmArchiveOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"journey" | "agent" | "activity" | "whatsapp" | "notes" | "tasks">(
    "journey",
  );

  const { makeCall } = useTelephony();
  const { data: lead, isLoading } = useLeadDetailApi(leadId);

  const { mutate: updateLead } = useLeadUpdateApi(() => {
    toast.success("Lead status updated");
  });

  const { mutate: archiveLead, isPending: isArchivingLead } = useLeadArchiveApi(() => {
    router.push("/leads");
  });

  if (isLoading) {
    return (
      <Container className="w-full h-full flex items-center justify-center py-20">
        <Spinner />
      </Container>
    );
  }

  if (!lead) {
    return (
      <Container className="w-full h-full py-12 text-center">
        <h2 className="text-lg font-semibold text-spruce-900">Lead Not Found</h2>
        <p className="text-xs text-spruce-mist mt-1 mb-4">
          The requested lead could not be found or has been removed.
        </p>
        <Link href="/leads">
          <Button variant="outline" size="sm" className="rounded-[2px]">
            Back to Leads
          </Button>
        </Link>
      </Container>
    );
  }

  return (
    <Container className="w-full h-full pb-10">
      {/* Top Header / Context */}
      <div className="mb-4 flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-charcoal-100 pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/leads"
            className="size-8 rounded-[2px] border border-charcoal-100 flex items-center justify-center text-spruce-mist hover:text-spruce-900 hover:bg-charcoal-mist transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-[475] text-spruce-900 tracking-tight">
                {lead.leadName?.trim() || lead.email || lead.phone || "Unnamed lead #" + lead.id}
              </h1>
              {lead.leadTemperature === "HOT" && (
                <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-[2px] bg-red-50 text-red-700 border border-red-200">
                  <Flame className="w-3 h-3 fill-red-500 text-red-500" />
                  Hot Prospect
                </span>
              )}
              {lead.leadTemperature === "WARM" && (
                <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-[2px] bg-amber-50 text-amber-700 border border-amber-200">
                  <Sun className="w-3 h-3 text-amber-500" />
                  Warm
                </span>
              )}
              {lead.leadTemperature === "COLD" && (
                <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-[2px] bg-blue-50 text-blue-700 border border-blue-200">
                  <Snowflake className="w-3 h-3 text-blue-500" />
                  Cold
                </span>
              )}
            </div>
            <p className="text-xs text-spruce-mist mt-0.5">
              {lead.jobTitle ? `${lead.jobTitle} • ` : ""}
              {lead.companyName || "Independent Prospect"}
            </p>
            <div className="mt-1.5">
              <SlaBadge
                status={lead.slaStatus}
                dueAt={lead.slaDueAt}
                firstResponseAt={lead.firstResponseAt}
                createdAt={lead.createdAt}
              />
            </div>
          </div>
        </div>

        {/* CTA Bar */}
        <div className="flex items-center gap-2">
          {lead.converted ? (
            <Link
              href={`/deals/${lead.convertedDealId}`}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[2px] bg-emerald-50 text-emerald-800 border border-emerald-300 text-xs font-semibold hover:bg-emerald-100 transition-colors shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Converted to Deal #{lead.convertedDealId}
              <ExternalLink className="w-3 h-3" />
            </Link>
          ) : (
            <Button
              onClick={() => setConvertModalOpen(true)}
              className="rounded-[2px] h-9 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-pure-white px-4 shadow-sm hover:shadow-[0_0_12px_rgba(16,185,129,0.35)] gap-1.5 cursor-pointer transition-all"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Convert to Deal
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          )}

          {lead.phone && (
            <Button
              size="sm"
              onClick={() =>
                makeCall(lead.phone!, {
                  name: lead.leadName,
                  type: "lead",
                  id: lead.id,
                  phone: lead.phone!,
                  companyName: lead.companyName || undefined,
                })
              }
              className="rounded-[2px] h-9 text-xs border-emerald-300 text-emerald-800 bg-emerald-50 hover:bg-emerald-100 gap-1.5 cursor-pointer shadow-2xs font-semibold"
            >
              <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
              Dial Prospect
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={() => setLogCallOpen(true)}
            className="rounded-[2px] h-9 text-xs border-charcoal-100 text-spruce-800 hover:bg-charcoal-mist gap-1.5 cursor-pointer"
          >
            <PhoneCall className="w-3.5 h-3.5 text-spruce-700" />
            Log Call
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setEditModalOpen(true)}
            className="rounded-[2px] h-9 text-xs border-charcoal-100 text-spruce-800 hover:bg-charcoal-mist gap-1.5 cursor-pointer"
          >
            <Edit className="w-3.5 h-3.5" />
            Edit
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setConfirmArchiveOpen(true)}
            className="rounded-[2px] h-9 text-xs text-red-600 hover:bg-red-50 hover:text-red-700 gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Main Grid: Left Details Sidebar + Right Activity Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Properties Card */}
        <div className="lg:col-span-4 space-y-4">
          {/* Card 1: Status & Scoring */}
          <div className="bg-pure-white border border-charcoal-100 rounded-[3px] p-4 shadow-xs">
            <h2 className="text-xs font-semibold text-spruce-900 uppercase tracking-wider mb-3">
              Qualification State
            </h2>
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] text-spruce-mist mb-1">
                  Lifecycle Stage
                </label>
                <select
                  value={lead.status}
                  onChange={(e) =>
                    updateLead({
                      id: lead.id,
                      status: e.target.value as LeadStatus,
                    })
                  }
                  className="w-full text-xs h-8 px-2.5 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 font-semibold focus:outline-none focus:border-spruce-600 cursor-pointer"
                >
                  <option value="NEW">New Lead</option>
                  <option value="CONTACTED">Contacted</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="QUALIFIED">Qualified</option>
                  <option value="UNQUALIFIED">Unqualified</option>
                  <option value="LOST">Lost</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-[2px] bg-charcoal-mist/50 border border-charcoal-100">
                <span className="text-xs font-medium text-spruce-800">
                  Lead Score
                </span>
                <span className="text-sm font-mono font-bold text-spruce-900 px-2 py-0.5 rounded-[2px] bg-pure-white border border-charcoal-100">
                  {lead.leadScore ?? "—"} / 100
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Contact Details */}
          <div className="bg-pure-white border border-charcoal-100 rounded-[3px] p-4 shadow-xs">
            <h2 className="text-xs font-semibold text-spruce-900 uppercase tracking-wider mb-3">
              Contact Details
            </h2>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-spruce-mist shrink-0" />
                <span className="text-spruce-900 font-medium">
                  {lead.firstName || lead.lastName
                    ? `${lead.firstName || ""} ${lead.lastName || ""}`.trim()
                    : lead.leadName}
                </span>
              </div>

              {lead.email && (
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-spruce-mist shrink-0" />
                  <a
                    href={`mailto:${lead.email}`}
                    className="text-emerald-700 hover:underline truncate"
                  >
                    {lead.email}
                  </a>
                </div>
              )}

              {lead.phone && (
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-spruce-mist shrink-0" />
                    <span className="text-spruce-800 font-mono">
                      {lead.phone}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      makeCall(lead.phone!, {
                        name: lead.leadName,
                        type: "lead",
                        id: lead.id,
                        phone: lead.phone!,
                        companyName: lead.companyName || undefined,
                      })
                    }
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-emerald-50 text-emerald-800 border border-emerald-300 text-[10.5px] font-semibold hover:bg-emerald-100 transition-colors cursor-pointer"
                    title="Call with in-browser softphone"
                  >
                    <PhoneCall className="w-3 h-3 text-emerald-600" />
                    Call
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Card 3: Company Details */}
          <div className="bg-pure-white border border-charcoal-100 rounded-[3px] p-4 shadow-xs">
            <h2 className="text-xs font-semibold text-spruce-900 uppercase tracking-wider mb-3">
              Company Intelligence
            </h2>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2">
                <Building2 className="w-3.5 h-3.5 text-spruce-mist shrink-0" />
                <span className="font-semibold text-spruce-900">
                  {lead.companyName || "—"}
                </span>
              </div>

              {lead.website && (
                <div className="flex items-center gap-2">
                  <Globe className="w-3.5 h-3.5 text-spruce-mist shrink-0" />
                  <a
                    href={lead.website.startsWith("http") ? lead.website : `https://${lead.website}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-emerald-700 hover:underline truncate"
                  >
                    {lead.website}
                  </a>
                </div>
              )}

              {lead.industry && (
                <div className="flex items-center justify-between text-[11px] pt-1">
                  <span className="text-spruce-mist">Industry</span>
                  <span className="font-medium text-spruce-900">
                    {lead.industry}
                  </span>
                </div>
              )}

              {lead.territory && (
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-spruce-mist">Territory</span>
                  <span className="font-medium text-spruce-900">
                    {lead.territory}
                  </span>
                </div>
              )}

              {lead.annualRevenue && (
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-spruce-mist">Revenue</span>
                  <span className="font-medium text-spruce-900">
                    {lead.annualRevenue}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Card 4: Ownership & Attribution */}
          <div className="bg-pure-white border border-charcoal-100 rounded-[3px] p-4 shadow-xs">
            <h2 className="text-xs font-semibold text-spruce-900 uppercase tracking-wider mb-3">
              Attribution
            </h2>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-spruce-mist">Source</span>
                <span className="font-medium text-spruce-900">
                  {lead.source || "Direct / Organic"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-spruce-mist">Lead Owner</span>
                <span className="font-medium text-spruce-900">
                  {lead.owner
                    ? `${lead.owner.firstName} ${lead.owner.lastName || ""}`.trim()
                    : "Unassigned"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-spruce-mist">Captured</span>
                <span className="text-spruce-mist font-mono text-[11px]">
                  {new Date(lead.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="pt-2 border-t border-charcoal-100 flex items-center justify-between">
                <span className="text-[11px] text-spruce-mist">Pre-Conversion</span>
                <button
                  type="button"
                  onClick={() => setActiveTab("journey")}
                  className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Globe className="size-3" />
                  View Web Journey →
                </button>
              </div>
            </div>
          </div>

          {/* Custom Properties */}
          <CustomPropertyEditor objectType="lead" recordId={lead.id} />
        </div>

        {/* Right Column: Activity Stream & Collaboration Tabs */}
        <div className="lg:col-span-8 bg-pure-white border border-charcoal-100 rounded-[3px] p-5 shadow-xs">
          {/* Tabs header */}
          <div className="flex items-center gap-4 border-b border-charcoal-100 pb-2.5 mb-4 overflow-x-auto no-scrollbar whitespace-nowrap">
            <button
              type="button"
              onClick={() => setActiveTab("journey")}
              className={`text-xs font-semibold pb-1 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "journey"
                  ? "border-emerald-600 text-emerald-800"
                  : "border-transparent text-spruce-mist hover:text-spruce-900"
              }`}
            >
              <Globe className="size-3 text-emerald-600" />
              Pre-Conversion Web Journey
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("agent")}
              className={`text-xs font-semibold pb-1 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "agent"
                  ? "border-emerald-600 text-emerald-800"
                  : "border-transparent text-spruce-mist hover:text-spruce-900"
              }`}
            >
              <Sparkles className="size-3 text-emerald-600" />
              Agent Intelligence &amp; Dossier
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("activity")}
              className={`text-xs font-semibold pb-1 border-b-2 transition-all cursor-pointer ${
                activeTab === "activity"
                  ? "border-emerald-600 text-emerald-800"
                  : "border-transparent text-spruce-mist hover:text-spruce-900"
              }`}
            >
              Activity Timeline
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("whatsapp")}
              className={`text-xs font-semibold pb-1 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "whatsapp"
                  ? "border-emerald-600 text-emerald-800"
                  : "border-transparent text-spruce-mist hover:text-spruce-900"
              }`}
            >
              <MessageSquare className="size-3 text-emerald-600" />
              WhatsApp
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("notes")}
              className={`text-xs font-semibold pb-1 border-b-2 transition-all cursor-pointer ${
                activeTab === "notes"
                  ? "border-emerald-600 text-emerald-800"
                  : "border-transparent text-spruce-mist hover:text-spruce-900"
              }`}
            >
              Notes
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("tasks")}
              className={`text-xs font-semibold pb-1 border-b-2 transition-all cursor-pointer ${
                activeTab === "tasks"
                  ? "border-emerald-600 text-emerald-800"
                  : "border-transparent text-spruce-mist hover:text-spruce-900"
              }`}
            >
              Action Items
            </button>
          </div>

          {/* Tab: Web Journey */}
          {activeTab === "journey" && <WebJourneyCard leadId={lead.id} />}

          {/* Tab: Agent Intelligence & Dossier */}
          {activeTab === "agent" && <AgentPanel leadId={lead.id} />}

          {/* Tab: WhatsApp Live Chat */}
          {activeTab === "whatsapp" && (
            <WhatsAppChatTab
              recipientPhone={lead.phone}
              leadId={lead.id}
              recipientName={lead.leadName}
            />
          )}

          {/* Tab 1: Activity Timeline */}
          {activeTab === "activity" && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 p-3 rounded-[2px] bg-charcoal-mist/40 border border-charcoal-100">
                <div className="size-6 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                  ✓
                </div>
                <div>
                  <p className="text-xs font-semibold text-spruce-900">
                    Lead created in system
                  </p>
                  <p className="text-[11px] text-spruce-mist">
                    Captured on {new Date(lead.createdAt).toLocaleString()} via{" "}
                    {lead.source || "Platform"}
                  </p>
                </div>
              </div>

              {lead.converted && (
                <div className="flex items-start gap-3 p-3 rounded-[2px] bg-emerald-50/60 border border-emerald-200">
                  <div className="size-6 rounded-full bg-emerald-600 text-pure-white font-bold flex items-center justify-center text-xs shrink-0 mt-0.5">
                    ★
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-emerald-900">
                      Successfully Promoted to Deal
                    </p>
                    <p className="text-[11px] text-emerald-700">
                      Converted on{" "}
                      {lead.convertedAt
                        ? new Date(lead.convertedAt).toLocaleString()
                        : "recently"}
                      . Target Deal ID: #{lead.convertedDealId}.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 2: Notes */}
          {activeTab === "notes" && (
            <div className="py-6 text-center text-spruce-mist text-xs">
              <p>Keep track of meeting minutes, prospect requirements, and internal commentary.</p>
            </div>
          )}

          {/* Tab 3: Action Items */}
          {activeTab === "tasks" && (
            <div className="py-6 text-center text-spruce-mist text-xs">
              <p>Schedule qualification calls, discovery syncs, and follow-ups for this lead.</p>
            </div>
          )}
        </div>
      </div>

      {/* Convert to Deal Modal */}
      <ConvertToDealModal
        lead={lead}
        open={convertModalOpen}
        onClose={() => setConvertModalOpen(false)}
      />

      {/* Edit Lead Form */}
      <LeadForm
        id={lead.id}
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        triggerButton={false}
      />

      {/* Log Call Modal */}
      <LogCallModal
        open={logCallOpen}
        onClose={() => setLogCallOpen(false)}
        defaultValues={{
          leadId: lead.id,
          leadName: lead.leadName,
          phoneNumber: lead.phone || undefined,
        }}
      />

      <ConfirmDialog
        open={confirmArchiveOpen}
        onOpenChange={setConfirmArchiveOpen}
        title="Archive lead?"
        description={`${lead.leadName?.trim() || "This lead"} will be moved to Archived. You can restore it anytime from Leads → Archived.`}
        confirmLabel="Archive"
        variant="default"
        isPending={isArchivingLead}
        onConfirm={() => archiveLead(lead.id)}
      />
    </Container>
  );
};
