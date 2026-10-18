"use client";

import React, { useState } from "react";
import {
  Bot,
  Sparkles,
  Send,
  Check,
  X,
  Plus,
  RefreshCw,
  Globe,
  Mail,
  Building2,
  Calendar,
  Flame,
  UserCheck,
  ShieldAlert,
  ArrowRight,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useOutboundAgentApi } from "@/hooks/http-api/agent/useOutboundAgentApi";
import { useAiSettingsApi } from "@/hooks/http-api/agent/useAiSettingsApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";

export default function OutboundAgentPage() {
  const [activeTab, setActiveTab] = useState<"outbox" | "campaigns" | "add_prospects">("outbox");
  const [selectedCampaignId, setSelectedCampaignId] = useState<number | undefined>(undefined);
  const [isNewCampaignOpen, setIsNewCampaignOpen] = useState(false);

  // New Campaign Form State
  const [newCampaignName, setNewCampaignName] = useState("");
  const [newTargetAudience, setNewTargetAudience] = useState("");
  const [newValueProp, setNewValueProp] = useState("");
  const [newRequireApproval, setNewRequireApproval] = useState(true);
  const [newMaxDailySends, setNewMaxDailySends] = useState(25);

  // Add Prospects Form State
  const [prospectCompany, setProspectCompany] = useState("");
  const [prospectWebsite, setProspectWebsite] = useState("");
  const [prospectName, setProspectName] = useState("");
  const [prospectEmail, setProspectEmail] = useState("");
  const [prospectTitle, setProspectTitle] = useState("Managing Director");
  const [prospectCity, setProspectCity] = useState("Austin, TX");

  const { data: aiSettings } = useAiSettingsApi();
  const {
    campaigns,
    isLoadingCampaigns,
    outbox,
    isOutboxLoading,
    createCampaign,
    isCreatingCampaign,
    addProspects,
    isAddingProspects,
    profileProspects,
    isProfiling,
    generateSequences,
    isGenerating,
    approveDraft,
    rejectDraft,
    approveAllDrafts,
    isApprovingAll,
    sendDueDrafts,
    isSendingDue,
  } = useOutboundAgentApi(selectedCampaignId);

  // Derived stats
  const totalProspects = campaigns.reduce((acc, c) => acc + (c.totalProspects || 0), 0);
  const totalSent = campaigns.reduce((acc, c) => acc + (c.totalSent || 0), 0);
  const totalReplied = campaigns.reduce((acc, c) => acc + (c.totalReplied || 0), 0);
  const totalInterested = campaigns.reduce((acc, c) => acc + (c.totalInterested || 0), 0);

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampaignName.trim() || !newTargetAudience.trim() || !newValueProp.trim()) {
      toast.error("Please fill in all campaign fields.");
      return;
    }
    createCampaign(
      {
        name: newCampaignName.trim(),
        targetAudience: newTargetAudience.trim(),
        valueProposition: newValueProp.trim(),
        requireApproval: newRequireApproval,
        maxDailySends: newMaxDailySends,
      },
      {
        onSuccess: (data: any) => {
          setIsNewCampaignOpen(false);
          setNewCampaignName("");
          setNewTargetAudience("");
          setNewValueProp("");
          if (data?.id) setSelectedCampaignId(data.id);
        },
      },
    );
  };

  const handleAddProspect = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaignId && campaigns.length > 0) {
      setSelectedCampaignId(campaigns[0].id);
    }
    const targetCampaign = selectedCampaignId || (campaigns.length > 0 ? campaigns[0].id : null);
    if (!targetCampaign) {
      toast.error("Please select or launch a campaign first.");
      return;
    }
    if (!prospectCompany.trim() || !prospectName.trim() || !prospectEmail.trim()) {
      toast.error("Company, contact name, and email are required.");
      return;
    }

    addProspects(
      {
        prospects: [
          {
            companyName: prospectCompany.trim(),
            website: prospectWebsite.trim() || undefined,
            contactName: prospectName.trim(),
            email: prospectEmail.trim(),
            jobTitle: prospectTitle.trim() || undefined,
            city: prospectCity.trim() || undefined,
          },
        ],
      },
      {
        onSuccess: () => {
          setProspectCompany("");
          setProspectWebsite("");
          setProspectName("");
          setProspectEmail("");
        },
      },
    );
  };

  const handleQuickSeed = () => {
    if (!campaigns.length) {
      toast.error("Please create a campaign first.");
      return;
    }
    const targetId = selectedCampaignId || campaigns[0].id;
    addProspects({
      prospects: [
        {
          companyName: "Austin Dental Studio",
          website: "https://austindentalstudio.com",
          contactName: "Dr. Marcus Vance",
          email: "marcus@austindentalstudio.com",
          jobTitle: "Founder & Lead Surgeon",
          city: "Austin, TX",
        },
        {
          companyName: "Apex Digital Media",
          website: "https://apexmedia.io",
          contactName: "Sarah Chen",
          email: "sarah@apexmedia.io",
          jobTitle: "VP of Operations",
          city: "San Francisco, CA",
        },
        {
          companyName: "Lone Star Logistics",
          website: "https://lonestarlogistics.net",
          contactName: "David Miller",
          email: "david@lonestarlogistics.net",
          jobTitle: "Chief Operating Officer",
          city: "Dallas, TX",
        },
      ],
    });
  };

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-charcoal-200 bg-gradient-to-r from-spruce-900 via-spruce-850 to-emerald-950 p-6 text-white shadow-sm">
        <div className="flex items-start gap-4">
          <div className="grid size-12 place-items-center rounded-xl bg-white/10 text-emerald-300 backdrop-blur-md shrink-0">
            <Bot className="size-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight">Autonomous Outbound Sales Agent</h1>
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 border border-emerald-500/30">
                Harvey Engine
              </span>
            </div>
            <p className="mt-1 text-xs text-spruce-200/90 max-w-2xl leading-relaxed">
              Finds target prospects, profiles digital footprints (tech stack, ad spend, booking tools), writes tailored 3-email sequences using your AI API key, and auto-promotes interested replies to Rhinover Deals.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/settings/ai"
            className="flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium text-white hover:bg-white/20 transition"
          >
            <Sparkles className="size-3.5 text-emerald-300" />
            {aiSettings?.hasKey ? `Key: ${aiSettings.provider}` : "Configure AI Key"}
          </Link>
          <Button
            onClick={() => setIsNewCampaignOpen(true)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3.5 py-2 rounded-lg gap-1.5 shadow-sm"
          >
            <Plus className="size-3.5" />
            Launch Campaign
          </Button>
        </div>
      </div>

      {/* Stats Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-xl border border-charcoal-100 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-spruce-mist text-xs font-medium">
            <span>Total Prospects</span>
            <Building2 className="size-4 text-spruce-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-spruce-950 tabular-nums">
            {totalProspects}
          </p>
          <p className="text-[11px] text-spruce-mist mt-0.5">Sourced across all campaigns</p>
        </div>

        <div className="rounded-xl border border-charcoal-100 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-spruce-mist text-xs font-medium">
            <span>Outbox Dispatched</span>
            <Send className="size-4 text-spruce-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-spruce-950 tabular-nums">
            {totalSent}
          </p>
          <p className="text-[11px] text-spruce-mist mt-0.5">Cold emails sent to verified inboxes</p>
        </div>

        <div className="rounded-xl border border-charcoal-100 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between text-spruce-mist text-xs font-medium">
            <span>Responses Received</span>
            <Mail className="size-4 text-spruce-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-spruce-950 tabular-nums">
            {totalReplied}
          </p>
          <p className="text-[11px] text-spruce-mist mt-0.5">Intent classified by LLM</p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 shadow-2xs">
          <div className="flex items-center justify-between text-emerald-800 text-xs font-medium">
            <span>Interested (Deals Created)</span>
            <Flame className="size-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-950 tabular-nums">
            {totalInterested}
          </p>
          <p className="text-[11px] text-emerald-700 mt-0.5">Auto-promoted to Speed-to-Lead SLA</p>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="flex items-center justify-between border-b border-charcoal-200 pb-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("outbox")}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === "outbox"
                ? "bg-spruce-800 text-white shadow-xs"
                : "text-spruce-600 hover:text-spruce-900 hover:bg-spruce-50"
            }`}
          >
            <Send className="size-3.5" />
            Outbox Decisions Desk
            {outbox.length > 0 && (
              <span className="rounded-full bg-emerald-500 px-2 py-0.2 text-[10px] text-white font-bold ml-1">
                {outbox.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("campaigns")}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === "campaigns"
                ? "bg-spruce-800 text-white shadow-xs"
                : "text-spruce-600 hover:text-spruce-900 hover:bg-spruce-50"
            }`}
          >
            <Bot className="size-3.5" />
            Campaigns Hub ({campaigns.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("add_prospects")}
            className={`flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === "add_prospects"
                ? "bg-spruce-800 text-white shadow-xs"
                : "text-spruce-600 hover:text-spruce-900 hover:bg-spruce-50"
            }`}
          >
            <Plus className="size-3.5" />
            Add Prospects
          </button>
        </div>

        {activeTab === "outbox" && outbox.length > 0 && (
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => approveAllDrafts()}
              disabled={isApprovingAll}
              className="text-xs h-8 border-emerald-300 text-emerald-800 hover:bg-emerald-50 font-medium"
            >
              <Check className="size-3.5 mr-1 text-emerald-600" />
              Approve All ({outbox.length})
            </Button>
            <Button
              size="sm"
              onClick={() => sendDueDrafts()}
              disabled={isSendingDue}
              className="text-xs h-8 bg-spruce-800 hover:bg-spruce-900 text-white font-medium gap-1.5"
            >
              <Send className="size-3.5" />
              Dispatch Due Drafts
            </Button>
          </div>
        )}
      </div>

      {/* Tab 1: Outbox Decisions Desk */}
      {activeTab === "outbox" && (
        <div className="flex flex-col gap-4">
          {isOutboxLoading ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-charcoal-100 bg-white">
              <Spinner className="size-6 text-spruce-600" />
            </div>
          ) : outbox.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-charcoal-200 bg-white p-12 text-center">
              <div className="grid size-12 place-items-center rounded-full bg-spruce-50 text-spruce-600 mb-3">
                <Check className="size-6 text-emerald-600" />
              </div>
              <h3 className="text-sm font-semibold text-spruce-950">Outbox is completely clear</h3>
              <p className="text-xs text-spruce-mist max-w-sm mt-1 mb-4">
                No cold email drafts waiting for review. You can generate new bespoke AI sequences from your active campaigns.
              </p>
              {campaigns.length > 0 ? (
                <Button
                  size="sm"
                  onClick={() => generateSequences()}
                  disabled={isGenerating}
                  className="bg-spruce-800 hover:bg-spruce-900 text-white text-xs gap-1.5"
                >
                  <Sparkles className="size-3.5" />
                  Generate AI Sequences for Campaign
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => setIsNewCampaignOpen(true)}
                  className="bg-emerald-700 hover:bg-emerald-600 text-white text-xs gap-1.5"
                >
                  <Plus className="size-3.5" />
                  Create Your First Outbound Campaign
                </Button>
              )}
            </div>
          ) : (
            <div className="grid gap-4">
              {outbox.map((draft) => (
                <div
                  key={draft.id}
                  className="flex flex-col md:flex-row md:items-start justify-between gap-4 rounded-xl border border-charcoal-200 bg-white p-5 shadow-xs transition hover:border-spruce-300"
                >
                  <div className="flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-spruce-100 px-2 py-0.5 text-[11px] font-semibold text-spruce-800">
                        Email #{draft.stepNumber} ({draft.framework})
                      </span>
                      <h4 className="text-sm font-bold text-spruce-950">
                        {draft.subject}
                      </h4>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-spruce-mist">
                      <span className="font-semibold text-spruce-800">
                        To: {draft.prospect?.contactName} ({draft.prospect?.email})
                      </span>
                      <span>·</span>
                      <span>Company: {draft.prospect?.companyName}</span>
                      {draft.prospect?.city && (
                        <>
                          <span>·</span>
                          <span>{draft.prospect?.city}</span>
                        </>
                      )}
                    </div>

                    {/* Profiled Signals Badge */}
                    {draft.prospect?.profileSignals && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[10px] uppercase font-bold text-spruce-400">Observed Signals:</span>
                        {draft.prospect.profileSignals.industrySegment && (
                          <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-800 border border-emerald-100">
                            {draft.prospect.profileSignals.industrySegment}
                          </span>
                        )}
                        {draft.prospect.profileSignals.hasOnlineBooking && (
                          <span className="rounded bg-spruce-50 px-2 py-0.5 text-[10px] font-medium text-spruce-800 border border-spruce-100">
                            Online Booking Available
                          </span>
                        )}
                        {draft.prospect.profileSignals.runningAds && (
                          <span className="rounded bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800 border border-amber-100">
                            Active Ad Campaigns Detected
                          </span>
                        )}
                      </div>
                    )}

                    <div className="rounded-lg bg-charcoal-50/70 p-3.5 text-xs text-spruce-900 leading-relaxed whitespace-pre-wrap border border-charcoal-100 font-sans">
                      {draft.body}
                    </div>
                  </div>

                  <div className="flex md:flex-col items-center gap-2 shrink-0 md:pt-1">
                    <Button
                      size="sm"
                      onClick={() => approveDraft(draft.id)}
                      className="w-full md:w-28 text-xs bg-emerald-700 hover:bg-emerald-600 text-white font-medium gap-1.5"
                    >
                      <Check className="size-3.5" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => rejectDraft(draft.id)}
                      className="w-full md:w-28 text-xs border-charcoal-200 text-spruce-600 hover:bg-red-50 hover:text-red-700 hover:border-red-200"
                    >
                      <X className="size-3.5 mr-1" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Campaigns Hub */}
      {activeTab === "campaigns" && (
        <div className="flex flex-col gap-4">
          {isLoadingCampaigns ? (
            <div className="flex h-48 items-center justify-center">
              <Spinner className="size-6 text-spruce-600" />
            </div>
          ) : campaigns.length === 0 ? (
            <div className="rounded-xl border border-charcoal-200 bg-white p-8 text-center">
              <Bot className="size-8 text-spruce-400 mx-auto mb-2" />
              <p className="text-xs text-spruce-mist mb-3">No outbound campaigns created yet.</p>
              <Button
                size="sm"
                onClick={() => setIsNewCampaignOpen(true)}
                className="bg-spruce-800 hover:bg-spruce-900 text-white text-xs gap-1.5"
              >
                <Plus className="size-3.5" />
                Launch First Campaign
              </Button>
            </div>
          ) : (
            <div className="grid gap-4">
              {campaigns.map((camp) => (
                <div
                  key={camp.id}
                  className="rounded-xl border border-charcoal-200 bg-white p-5 shadow-xs flex flex-col gap-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-charcoal-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-spruce-950">{camp.name}</h3>
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800 border border-emerald-200 capitalize">
                          {camp.status}
                        </span>
                      </div>
                      <p className="text-xs text-spruce-mist mt-0.5">
                        Target: {camp.targetAudience}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedCampaignId(camp.id);
                          profileProspects();
                        }}
                        disabled={isProfiling}
                        className="text-xs h-7.5 border-charcoal-200 text-spruce-700 hover:bg-spruce-50 gap-1.5"
                      >
                        <Globe className="size-3.5 text-spruce-500" />
                        Profile Sites (Free)
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedCampaignId(camp.id);
                          generateSequences();
                        }}
                        disabled={isGenerating}
                        className="text-xs h-7.5 bg-spruce-800 hover:bg-spruce-900 text-white gap-1.5"
                      >
                        <Sparkles className="size-3.5 text-emerald-300" />
                        Generate AI Sequences
                      </Button>
                    </div>
                  </div>

                  <div className="text-xs text-spruce-900">
                    <span className="font-semibold text-spruce-800">Value Proposition: </span>
                    {camp.valueProposition}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
                    <div className="rounded-lg bg-charcoal-50 p-2 text-center">
                      <span className="text-[10px] text-spruce-mist uppercase">Prospects</span>
                      <p className="font-bold text-spruce-950">{camp.totalProspects}</p>
                    </div>
                    <div className="rounded-lg bg-charcoal-50 p-2 text-center">
                      <span className="text-[10px] text-spruce-mist uppercase">Sent</span>
                      <p className="font-bold text-spruce-950">{camp.totalSent}</p>
                    </div>
                    <div className="rounded-lg bg-charcoal-50 p-2 text-center">
                      <span className="text-[10px] text-spruce-mist uppercase">Replied</span>
                      <p className="font-bold text-spruce-950">{camp.totalReplied}</p>
                    </div>
                    <div className="rounded-lg bg-emerald-50/70 p-2 text-center border border-emerald-100">
                      <span className="text-[10px] text-emerald-800 uppercase font-semibold">Interested</span>
                      <p className="font-bold text-emerald-950">{camp.totalInterested}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Add Prospects */}
      {activeTab === "add_prospects" && (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 rounded-xl border border-charcoal-200 bg-white p-6 shadow-xs">
            <h3 className="text-sm font-bold text-spruce-950 mb-1">Add Targeted Prospects</h3>
            <p className="text-xs text-spruce-mist mb-5">
              Enter prospects to target. The agent will read their website, extract signals, and draft bespoke emails with your AI API key.
            </p>

            <form onSubmit={handleAddProspect} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-spruce-800">Company Name *</label>
                <Input
                  value={prospectCompany}
                  onChange={(e) => setProspectCompany(e.target.value)}
                  placeholder="e.g. Austin Dental Studio"
                  required
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-spruce-800">Website URL</label>
                <Input
                  value={prospectWebsite}
                  onChange={(e) => setProspectWebsite(e.target.value)}
                  placeholder="e.g. https://austindentalstudio.com"
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-spruce-800">Contact Name *</label>
                <Input
                  value={prospectName}
                  onChange={(e) => setProspectName(e.target.value)}
                  placeholder="e.g. Dr. Marcus Vance"
                  required
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-spruce-800">Email Address *</label>
                <Input
                  type="email"
                  value={prospectEmail}
                  onChange={(e) => setProspectEmail(e.target.value)}
                  placeholder="e.g. marcus@austindentalstudio.com"
                  required
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-spruce-800">Job Title</label>
                <Input
                  value={prospectTitle}
                  onChange={(e) => setProspectTitle(e.target.value)}
                  placeholder="e.g. Founder & Lead Surgeon"
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-spruce-800">City / Geography</label>
                <Input
                  value={prospectCity}
                  onChange={(e) => setProspectCity(e.target.value)}
                  placeholder="e.g. Austin, TX"
                  className="text-xs h-9"
                />
              </div>

              <div className="sm:col-span-2 pt-2 flex items-center justify-between">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleQuickSeed}
                  disabled={isAddingProspects}
                  className="text-xs border-spruce-200 text-spruce-800 hover:bg-spruce-50"
                >
                  ⚡ Load Sample B2B Prospects
                </Button>

                <Button
                  type="submit"
                  size="sm"
                  disabled={isAddingProspects}
                  className="bg-spruce-800 hover:bg-spruce-900 text-white text-xs px-4"
                >
                  {isAddingProspects ? <Spinner className="size-3.5 mr-1" /> : <Plus className="size-3.5 mr-1" />}
                  Add to Campaign
                </Button>
              </div>
            </form>
          </div>

          <div className="rounded-xl border border-spruce-200 bg-spruce-50/50 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-spruce-900 font-bold text-xs">
                <Zap className="size-4 text-emerald-600" />
                How Harvey Autonomous Engine Works
              </div>
              <ul className="mt-3 space-y-2.5 text-xs text-spruce-800 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-emerald-700">1.</span>
                  <span><strong>Website Profiler:</strong> Reads the prospect&apos;s site, detects their ad spend, CMS, and online booking friction points.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-emerald-700">2.</span>
                  <span><strong>AI Copywriter:</strong> Uses your configured OpenAI/Gemini/Claude API key to write a 3-email cold sequence.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-emerald-700">3.</span>
                  <span><strong>Outbox Review:</strong> Staged for your 1-click approval before dispatching.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-emerald-700">4.</span>
                  <span><strong>Automatic Lead &amp; Deal:</strong> If they reply interested, Rhinover automatically converts them to an active Deal &amp; starts the Speed-to-Lead timer!</span>
                </li>
              </ul>
            </div>

            <div className="pt-4 border-t border-spruce-200/60">
              <p className="text-[11px] text-spruce-600">
                Connected AI Model: <strong>{aiSettings?.model || "Standard Grounded Heuristics"}</strong>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* New Campaign Modal */}
      {isNewCampaignOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl border border-charcoal-200 bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-charcoal-100 pb-3">
              <div className="flex items-center gap-2">
                <Bot className="size-5 text-spruce-800" />
                <h3 className="text-sm font-bold text-spruce-950">Launch Autonomous Outbound Campaign</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsNewCampaignOpen(false)}
                className="text-spruce-mist hover:text-spruce-900 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-spruce-900">Campaign Name *</label>
                <Input
                  value={newCampaignName}
                  onChange={(e) => setNewCampaignName(e.target.value)}
                  placeholder="e.g. Dental Clinics - Austin Speed-to-Lead"
                  required
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-spruce-900">Target ICP / Industry *</label>
                <Input
                  value={newTargetAudience}
                  onChange={(e) => setNewTargetAudience(e.target.value)}
                  placeholder="e.g. Private dental clinics and surgical centers in Texas"
                  required
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-spruce-900">Product Value Proposition *</label>
                <textarea
                  value={newValueProp}
                  onChange={(e) => setNewValueProp(e.target.value)}
                  placeholder="e.g. Cut missed after-hours patient inquiries by 80% using automated cell bridging and instant WhatsApp reminders."
                  required
                  rows={3}
                  className="w-full rounded-md border border-charcoal-200 p-2.5 text-xs text-spruce-900 focus:outline-hidden focus:ring-1 focus:ring-spruce-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="font-semibold text-spruce-900">Max Sends Per Day</label>
                  <Input
                    type="number"
                    value={newMaxDailySends}
                    onChange={(e) => setNewMaxDailySends(parseInt(e.target.value, 10) || 25)}
                    min={1}
                    max={200}
                    className="text-xs h-9"
                  />
                </div>

                <div className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    id="requireApproval"
                    checked={newRequireApproval}
                    onChange={(e) => setNewRequireApproval(e.target.checked)}
                    className="size-4 rounded border-charcoal-300 text-spruce-800"
                  />
                  <label htmlFor="requireApproval" className="font-medium text-spruce-900 cursor-pointer">
                    Require Outbox Review
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-charcoal-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsNewCampaignOpen(false)}
                  className="text-xs h-8"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isCreatingCampaign}
                  className="text-xs h-8 bg-emerald-700 hover:bg-emerald-600 text-white font-medium"
                >
                  {isCreatingCampaign ? <Spinner className="size-3 mr-1" /> : null}
                  Create Campaign
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
