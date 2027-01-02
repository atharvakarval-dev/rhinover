"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Timer,
  Clock,
  ShieldAlert,
  BarChart3,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Sun,
  Snowflake,
  ExternalLink,
  RefreshCw,
  Calendar,
  Building,
  UserCheck,
  Zap,
  Hourglass,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/config/http-api/http-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableUsereSelect } from "@/components/common/searchable-user-select";
import { SlaBadge } from "@/components/common/sla-badge";

export interface WorkingDaySchedule {
  enabled: boolean;
  start: string;
  end: string;
}

export type WorkingHoursMap = Record<
  "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun",
  WorkingDaySchedule
>;

export interface SlaPolicy {
  id: number;
  name: string;
  description: string | null;
  firstResponseMinutes: number;
  businessHoursOnly: boolean;
  timezone: string;
  workingHours: WorkingHoursMap;
  holidays: string[];
  appliesToSources: string[];
  appliesToTemperatures: string[];
  priority: number;
  escalationUserId: number | null;
  escalationUser?: {
    id: number;
    firstName: string;
    lastName: string | null;
    email: string;
  } | null;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface SlaStats {
  days: number;
  total: number;
  met: number;
  breached: number;
  pending: number;
  compliancePercent: number | null;
  avgResponseMinutes: number | null;
  leaderboard: {
    ownerId: number | null;
    ownerName: string;
    met: number;
    breached: number;
    pending: number;
    compliancePercent: number | null;
    avgMinutes: number | null;
  }[];
}

export interface AtRiskLead {
  id: number;
  leadName: string;
  companyName: string | null;
  leadTemperature: string;
  slaStatus: "PENDING" | "BREACHED";
  slaDueAt: string | null;
  createdAt: string;
  owner?: {
    id: number;
    firstName: string;
    lastName: string | null;
    email: string;
  } | null;
}

export interface StagnantDeal {
  id: number;
  name: string;
  amount: number | null;
  stageId: number;
  stage?: {
    id: number;
    name: string;
    maxDwellHours: number | null;
  };
  pipeline?: {
    id: number;
    name: string;
  };
  owner?: {
    id: number;
    firstName: string;
    lastName: string | null;
    email: string;
  } | null;
  stageEnteredAt: string;
  stageDwellDueAt: string | null;
  stageDwellStatus: "PENDING" | "BREACHED" | "NOT_APPLICABLE";
  stageDwellBreachedAt: string | null;
}

const DEFAULT_WORKING_HOURS: WorkingHoursMap = {
  mon: { enabled: true, start: "09:00", end: "18:00" },
  tue: { enabled: true, start: "09:00", end: "18:00" },
  wed: { enabled: true, start: "09:00", end: "18:00" },
  thu: { enabled: true, start: "09:00", end: "18:00" },
  fri: { enabled: true, start: "09:00", end: "18:00" },
  sat: { enabled: false, start: "09:00", end: "18:00" },
  sun: { enabled: false, start: "09:00", end: "18:00" },
};

const TIMEZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Singapore",
  "Asia/Tokyo",
];

const DAYS_KEY: (keyof WorkingHoursMap)[] = [
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
  "sun",
];

const DAY_LABELS: Record<keyof WorkingHoursMap, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

export default function SlaSettingsPage() {
  const [activeTab, setActiveTab] = useState<"policies" | "at_risk" | "stats" | "stage_dwell">("policies");
  const [policies, setPolicies] = useState<SlaPolicy[]>([]);
  const [stats, setStats] = useState<SlaStats | null>(null);
  const [atRiskLeads, setAtRiskLeads] = useState<AtRiskLead[]>([]);
  const [stagnantDeals, setStagnantDeals] = useState<StagnantDeal[]>([]);
  const [checkingDwell, setCheckingDwell] = useState(false);
  const [loading, setLoading] = useState(true);

  // Policy Form Modal State
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formMinutes, setFormMinutes] = useState(60);
  const [formBusinessHoursOnly, setFormBusinessHoursOnly] = useState(true);
  const [formTimezone, setFormTimezone] = useState("UTC");
  const [formWorkingHours, setFormWorkingHours] = useState<WorkingHoursMap>(DEFAULT_WORKING_HOURS);
  const [formTemperatures, setFormTemperatures] = useState<string[]>([]);
  const [formSourcesInput, setFormSourcesInput] = useState("");
  const [formEscalationUserId, setFormEscalationUserId] = useState<number | null>(null);
  const [formEscalationUserName, setFormEscalationUserName] = useState("");
  const [formIsDefault, setFormIsDefault] = useState(false);
  const [formPriority, setFormPriority] = useState(100);

  const fetchPolicies = useCallback(async () => {
    try {
      const res = await api.get<SlaPolicy[]>("/sla/policies");
      setPolicies(res.data);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load SLA policies");
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const res = await api.get<SlaStats>("/sla/stats?days=30");
      setStats(res.data);
    } catch (err: any) {
      toast.error("Failed to load SLA statistics");
    }
  }, []);

  const fetchAtRisk = useCallback(async () => {
    try {
      const res = await api.get<AtRiskLead[]>("/sla/at-risk?limit=30");
      setAtRiskLeads(res.data);
    } catch (err: any) {
      toast.error("Failed to load at-risk leads");
    }
  }, []);

  const fetchStagnantDeals = useCallback(async () => {
    try {
      const res = await api.get<StagnantDeal[]>("/sla/stagnant-deals?limit=50");
      setStagnantDeals(res.data);
    } catch {
      // ignore
    }
  }, []);

  const handleCheckDwellBreaches = async () => {
    setCheckingDwell(true);
    try {
      const res = await api.post<number>("/sla/check-stage-dwell-breaches");
      toast.success(`Stagnation check complete. Flagged ${res.data} stagnant deals.`);
      await fetchStagnantDeals();
    } catch {
      toast.error("Failed to run stagnation check");
    } finally {
      setCheckingDwell(false);
    }
  };

  const refreshAll = useCallback(async () => {
    setLoading(true);
    await Promise.all([fetchPolicies(), fetchStats(), fetchAtRisk(), fetchStagnantDeals()]);
    setLoading(false);
  }, [fetchPolicies, fetchStats, fetchAtRisk, fetchStagnantDeals]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const openCreateModal = () => {
    setEditingId(null);
    setFormName("");
    setFormDescription("");
    setFormMinutes(60);
    setFormBusinessHoursOnly(true);
    setFormTimezone("UTC");
    setFormWorkingHours(DEFAULT_WORKING_HOURS);
    setFormTemperatures([]);
    setFormSourcesInput("");
    setFormEscalationUserId(null);
    setFormEscalationUserName("");
    setFormIsDefault(policies.length === 0);
    setFormPriority(100);
    setIsEditing(true);
  };

  const openEditModal = (p: SlaPolicy) => {
    setEditingId(p.id);
    setFormName(p.name);
    setFormDescription(p.description || "");
    setFormMinutes(p.firstResponseMinutes);
    setFormBusinessHoursOnly(p.businessHoursOnly);
    setFormTimezone(p.timezone || "UTC");
    setFormWorkingHours(p.workingHours || DEFAULT_WORKING_HOURS);
    setFormTemperatures(p.appliesToTemperatures || []);
    setFormSourcesInput((p.appliesToSources || []).join(", "));
    setFormEscalationUserId(p.escalationUserId || null);
    setFormEscalationUserName(
      p.escalationUser
        ? `${p.escalationUser.firstName} ${p.escalationUser.lastName || ""}`.trim()
        : "",
    );
    setFormIsDefault(p.isDefault);
    setFormPriority(p.priority);
    setIsEditing(true);
  };

  const handleSavePolicy = async () => {
    if (!formName.trim()) {
      toast.error("Policy name is required");
      return;
    }
    if (!formMinutes || formMinutes < 1) {
      toast.error("First response target must be at least 1 minute");
      return;
    }

    const payload = {
      name: formName.trim(),
      description: formDescription.trim() || undefined,
      firstResponseMinutes: Number(formMinutes),
      businessHoursOnly: formBusinessHoursOnly,
      timezone: formTimezone,
      workingHours: formWorkingHours,
      appliesToSources: formSourcesInput
        ? formSourcesInput.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
      appliesToTemperatures: formTemperatures,
      escalationUserId: formEscalationUserId,
      isDefault: formIsDefault,
      priority: Number(formPriority) || 100,
    };

    try {
      if (editingId) {
        await api.patch(`/sla/policies/${editingId}`, payload);
        toast.success("SLA policy updated");
      } else {
        await api.post("/sla/policies", payload);
        toast.success("SLA policy created");
      }
      setIsEditing(false);
      await Promise.all([fetchPolicies(), fetchStats()]);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to save SLA policy");
    }
  };

  const handleDeletePolicy = async (id: number) => {
    if (!confirm("Are you sure you want to delete this SLA policy?")) return;
    try {
      await api.delete(`/sla/policies/${id}`);
      toast.success("SLA policy deleted");
      await Promise.all([fetchPolicies(), fetchStats()]);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to delete policy");
    }
  };

  const handleManualFirstResponse = async (leadId: number) => {
    try {
      await api.post(`/sla/leads/${leadId}/first-response`);
      toast.success("First response recorded for lead");
      fetchAtRisk();
      fetchStats();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to record response");
    }
  };

  const toggleTemperature = (t: string) => {
    setFormTemperatures((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t],
    );
  };

  const updateDaySchedule = (
    day: keyof WorkingHoursMap,
    field: "enabled" | "start" | "end",
    val: any,
  ) => {
    setFormWorkingHours((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: val,
      },
    }));
  };

  const formatMinutes = (m: number) => {
    if (m < 60) return `${m} minutes`;
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return rem === 0 ? `${h} hour${h > 1 ? "s" : ""}` : `${h}h ${rem}m`;
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="pb-4 border-b border-charcoal-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] text-[11px] font-semibold tracking-wider uppercase bg-spruce-900/5 text-spruce-700 border border-charcoal-100 mb-2">
            <Timer className="w-3.5 h-3.5 text-spruce-700" />
            Service Level Agreements & Speed-to-Lead
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-spruce-900 font-display">
            SLA & Response Time Engine
          </h1>
          <p className="text-xs text-spruce-600 mt-1 max-w-2xl">
            Configure automated first-response countdowns, business hours schedules, breach escalation triggers, and velocity analytics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={refreshAll}
            className="h-8 text-xs border-charcoal-200 gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={openCreateModal}
            className="h-8 text-xs bg-spruce-900 hover:bg-spruce-800 text-pure-white gap-1.5 shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            New SLA Policy
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-charcoal-100 text-xs font-semibold gap-6">
        <button
          onClick={() => setActiveTab("policies")}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === "policies"
              ? "border-spruce-900 text-spruce-900"
              : "border-transparent text-spruce-mist hover:text-spruce-800"
          }`}
        >
          <Clock className="w-4 h-4" />
          Active Policies ({policies.length})
        </button>

        <button
          onClick={() => setActiveTab("at_risk")}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === "at_risk"
              ? "border-amber-600 text-amber-700 font-bold"
              : "border-transparent text-spruce-mist hover:text-spruce-800"
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-amber-600" />
          At-Risk & Overdue Funnel ({atRiskLeads.length})
        </button>

        <button
          onClick={() => setActiveTab("stats")}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === "stats"
              ? "border-spruce-900 text-spruce-900"
              : "border-transparent text-spruce-mist hover:text-spruce-800"
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          30-Day Compliance Analytics
        </button>

        <button
          onClick={() => setActiveTab("stage_dwell")}
          className={`pb-3 flex items-center gap-2 border-b-2 transition-colors ${
            activeTab === "stage_dwell"
              ? "border-rose-600 text-rose-700 font-bold"
              : "border-transparent text-spruce-mist hover:text-spruce-800"
          }`}
        >
          <Hourglass className="w-4 h-4 text-rose-600" />
          Stage Dwell Watch ({stagnantDeals.length})
        </button>
      </div>

      {/* ================= TAB 1: POLICIES ================= */}
      {activeTab === "policies" && (
        <div className="space-y-4">
          {policies.length === 0 ? (
            <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-12 text-center">
              <Timer className="w-10 h-10 text-spruce-300 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-spruce-900 mb-1">
                No SLA Policies Configured
              </h3>
              <p className="text-xs text-spruce-mist max-w-md mx-auto mb-4">
                Define first-response time goals (e.g. 15 minutes for Hot inbound leads) so reps never let high-intent prospects go cold.
              </p>
              <Button
                size="sm"
                onClick={openCreateModal}
                className="h-8 text-xs bg-spruce-900 text-pure-white"
              >
                <Plus className="w-3.5 h-3.5 mr-1.5" />
                Create Default Policy
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {policies.map((p) => (
                <div
                  key={p.id}
                  className="bg-pure-white border border-charcoal-100 rounded-[2px] p-5 shadow-2xs hover:border-spruce-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-spruce-900">
                            {p.name}
                          </h3>
                          {p.isDefault && (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-[2px] bg-emerald-50 text-emerald-700 border border-emerald-200">
                              Default
                            </span>
                          )}
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-[2px] bg-charcoal-mist border border-charcoal-100 text-spruce-600">
                            Priority #{p.priority}
                          </span>
                        </div>
                        {p.description && (
                          <p className="text-xs text-spruce-600 mt-1 line-clamp-2">
                            {p.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEditModal(p)}
                          className="h-7 w-7 p-0 text-spruce-600 hover:text-spruce-900"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeletePolicy(p.id)}
                          className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>

                    {/* Target Clock */}
                    <div className="mt-4 p-3 rounded-[2px] bg-spruce-900/5 border border-spruce-900/10 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-spruce-700" />
                        <span className="text-xs font-semibold text-spruce-900">
                          Target First Response:
                        </span>
                      </div>
                      <span className="text-sm font-bold text-spruce-900 font-mono">
                        {formatMinutes(p.firstResponseMinutes)}
                      </span>
                    </div>

                    {/* Details list */}
                    <div className="mt-3 space-y-1.5 text-xs text-spruce-700">
                      <div className="flex items-center justify-between">
                        <span className="text-spruce-mist">Working Schedule:</span>
                        <span className="font-medium text-spruce-900">
                          {p.businessHoursOnly ? `Business Hours (${p.timezone})` : "24/7 Continuous Clock"}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <span className="text-spruce-mist">Applies To Temperature:</span>
                        <div className="flex items-center gap-1">
                          {p.appliesToTemperatures && p.appliesToTemperatures.length > 0 ? (
                            p.appliesToTemperatures.map((t) => (
                              <span
                                key={t}
                                className="text-[10px] font-semibold px-1.5 py-0.2 rounded-[2px] bg-pure-white border border-charcoal-200 text-spruce-800"
                              >
                                {t}
                              </span>
                            ))
                          ) : (
                            <span className="text-spruce-mist">All Temperatures</span>
                          )}
                        </div>
                      </div>

                      {p.appliesToSources && p.appliesToSources.length > 0 && (
                        <div className="flex items-center justify-between">
                          <span className="text-spruce-mist">Inbound Sources:</span>
                          <span className="font-medium text-spruce-900 truncate max-w-[200px]">
                            {p.appliesToSources.join(", ")}
                          </span>
                        </div>
                      )}

                      {p.escalationUser && (
                        <div className="flex items-center justify-between">
                          <span className="text-spruce-mist">Escalation Recipient:</span>
                          <span className="font-medium text-spruce-900">
                            {p.escalationUser.firstName} {p.escalationUser.lastName || ""}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-charcoal-100 flex items-center justify-between text-[11px] text-spruce-mist">
                    <span>Matches incoming leads automatically</span>
                    <span className="text-emerald-700 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      Active
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: AT-RISK LEADS ================= */}
      {activeTab === "at_risk" && (
        <div className="space-y-4">
          <div className="bg-amber-50/60 border border-amber-200 rounded-[2px] p-4 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900">
              <span className="font-semibold">Real-Time First-Response Monitor:</span>{" "}
              Leads below are awaiting their initial rep touchpoint (outbound phone call, email, or meeting note).
              Once a rep makes contact or logs an activity, the clock stops automatically.
            </div>
          </div>

          {atRiskLeads.length === 0 ? (
            <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-12 text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-spruce-900 mb-1">
                Funnel in Full Compliance!
              </h3>
              <p className="text-xs text-spruce-mist max-w-sm mx-auto">
                No active leads are overdue or at imminent risk of breaching their response time SLA.
              </p>
            </div>
          ) : (
            <div className="bg-pure-white border border-charcoal-100 rounded-[2px] overflow-hidden shadow-2xs">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-charcoal-mist border-b border-charcoal-100 text-[11px] font-semibold text-spruce-mist uppercase tracking-wider">
                    <th className="py-2.5 px-3">Lead Name</th>
                    <th className="py-2.5 px-3">Company</th>
                    <th className="py-2.5 px-3">Temperature</th>
                    <th className="py-2.5 px-3">Assigned Owner</th>
                    <th className="py-2.5 px-3">SLA Status & Deadline</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-100">
                  {atRiskLeads.map((lead) => (
                    <tr
                      key={lead.id}
                      className="hover:bg-charcoal-mist/40 transition-colors"
                    >
                      <td className="py-3 px-3 font-semibold text-spruce-900">
                        <Link
                          href={`/leads/${lead.id}`}
                          className="hover:text-emerald-700 hover:underline flex items-center gap-1.5"
                        >
                          {lead.leadName}
                          <ExternalLink className="w-3 h-3 text-spruce-mist" />
                        </Link>
                      </td>
                      <td className="py-3 px-3 text-spruce-700">
                        {lead.companyName || "—"}
                      </td>
                      <td className="py-3 px-3">
                        {lead.leadTemperature === "HOT" && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-[2px] bg-red-50 text-red-700 border border-red-200">
                            <Flame className="w-2.5 h-2.5 text-red-500 fill-red-500" />
                            HOT
                          </span>
                        )}
                        {lead.leadTemperature === "WARM" && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-[2px] bg-amber-50 text-amber-700 border border-amber-200">
                            <Sun className="w-2.5 h-2.5 text-amber-500" />
                            WARM
                          </span>
                        )}
                        {lead.leadTemperature === "COLD" && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-[2px] bg-blue-50 text-blue-700 border border-blue-200">
                            <Snowflake className="w-2.5 h-2.5 text-blue-500" />
                            COLD
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-spruce-800">
                        {lead.owner
                          ? `${lead.owner.firstName} ${lead.owner.lastName || ""}`
                          : "Unassigned"}
                      </td>
                      <td className="py-3 px-3">
                        <SlaBadge
                          status={lead.slaStatus}
                          dueAt={lead.slaDueAt}
                          createdAt={lead.createdAt}
                        />
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleManualFirstResponse(lead.id)}
                          className="h-6 text-[10.5px] border-charcoal-200 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 font-semibold cursor-pointer"
                        >
                          <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                          Mark Contacted
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: ANALYTICS ================= */}
      {activeTab === "stats" && stats && (
        <div className="space-y-6">
          {/* Key Metric KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-4 shadow-2xs">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600">
                Compliance Rate
              </span>
              <div className="text-2xl font-bold text-spruce-900 mt-1 font-display">
                {stats.compliancePercent !== null ? `${stats.compliancePercent}%` : "N/A"}
              </div>
              <div className="text-[11px] text-spruce-mist mt-1">
                {stats.met} met / {stats.met + stats.breached} resolved
              </div>
            </div>

            <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-4 shadow-2xs">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600">
                Avg First Response
              </span>
              <div className="text-2xl font-bold text-spruce-900 mt-1 font-display">
                {stats.avgResponseMinutes !== null ? `${stats.avgResponseMinutes}m` : "N/A"}
              </div>
              <div className="text-[11px] text-spruce-mist mt-1">
                From creation to outbound contact
              </div>
            </div>

            <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-4 shadow-2xs">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-emerald-700">
                SLA Met (On-Time)
              </span>
              <div className="text-2xl font-bold text-emerald-700 mt-1 font-display">
                {stats.met}
              </div>
              <div className="text-[11px] text-spruce-mist mt-1">
                Within configured target window
              </div>
            </div>

            <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-4 shadow-2xs">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-red-600">
                Breaches (Missed)
              </span>
              <div className="text-2xl font-bold text-red-600 mt-1 font-display">
                {stats.breached}
              </div>
              <div className="text-[11px] text-spruce-mist mt-1">
                Triggered manager escalation alert
              </div>
            </div>
          </div>

          {/* Rep Leaderboard Table */}
          <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-5 shadow-2xs">
            <h3 className="text-sm font-bold text-spruce-900 mb-3 font-display">
              Sales Rep Speed-to-Lead Leaderboard
            </h3>
            {stats.leaderboard.length === 0 ? (
              <p className="text-xs text-spruce-mist py-4">No rep activity recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-charcoal-mist border-b border-charcoal-100 text-[11px] font-semibold text-spruce-mist uppercase tracking-wider">
                      <th className="py-2 px-3">Sales Representative</th>
                      <th className="py-2 px-3">Met</th>
                      <th className="py-2 px-3">Breached</th>
                      <th className="py-2 px-3">Pending</th>
                      <th className="py-2 px-3">Avg Response Time</th>
                      <th className="py-2 px-3">Compliance %</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-charcoal-100">
                    {stats.leaderboard.map((rep, idx) => (
                      <tr key={idx} className="hover:bg-charcoal-mist/40 transition-colors">
                        <td className="py-2.5 px-3 font-semibold text-spruce-900">
                          {rep.ownerName}
                        </td>
                        <td className="py-2.5 px-3 text-emerald-700 font-bold">{rep.met}</td>
                        <td className="py-2.5 px-3 text-red-600 font-bold">{rep.breached}</td>
                        <td className="py-2.5 px-3 text-spruce-600">{rep.pending}</td>
                        <td className="py-2.5 px-3 font-mono text-spruce-900">
                          {rep.avgMinutes !== null ? `${rep.avgMinutes} min` : "—"}
                        </td>
                        <td className="py-2.5 px-3">
                          {rep.compliancePercent !== null ? (
                            <div className="flex items-center gap-2">
                              <div className="w-20 bg-charcoal-200 h-2 rounded-full overflow-hidden">
                                <div
                                  className={`h-full ${
                                    rep.compliancePercent >= 80
                                      ? "bg-emerald-500"
                                      : rep.compliancePercent >= 60
                                      ? "bg-amber-500"
                                      : "bg-red-500"
                                  }`}
                                  style={{ width: `${Math.min(rep.compliancePercent, 100)}%` }}
                                />
                              </div>
                              <span className="font-semibold text-spruce-900">
                                {rep.compliancePercent}%
                              </span>
                            </div>
                          ) : (
                            <span className="text-spruce-mist">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 4: STAGE DWELL WATCH ================= */}
      {activeTab === "stage_dwell" && (
        <div className="space-y-4">
          <div className="bg-rose-50/60 border border-rose-200 rounded-[2px] p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Hourglass className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
              <div className="text-xs text-rose-950">
                <span className="font-semibold text-rose-900">Pipeline Stage Dwell-Time SLAs (Stagnation Watch):</span>{" "}
                Identifies deals that remain stuck in pipeline stages beyond their maximum dwell limit (configured in Pipeline Settings). 
                Stagnant deals trigger manager breach alerts and pinpoint where revenue is bottlenecked.
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={handleCheckDwellBreaches}
              disabled={checkingDwell}
              className="h-8 text-xs shrink-0 flex items-center gap-1.5 border-rose-300 text-rose-800 hover:bg-rose-100/50 bg-pure-white"
            >
              {checkingDwell ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-rose-600" />
              ) : (
                <Zap className="w-3.5 h-3.5 text-rose-600" />
              )}
              {checkingDwell ? "Checking Deals..." : "Run Stagnation Check"}
            </Button>
          </div>

          {stagnantDeals.length === 0 ? (
            <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-12 text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
              <h3 className="text-sm font-semibold text-spruce-900 mb-1">
                No Stagnant Deals Found!
              </h3>
              <p className="text-xs text-spruce-mist max-w-sm mx-auto">
                All active pipeline deals are progressing smoothly within their configured stage dwell hour targets.
              </p>
            </div>
          ) : (
            <div className="bg-pure-white border border-charcoal-100 rounded-[2px] overflow-hidden shadow-2xs">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-charcoal-mist border-b border-charcoal-100 text-[11px] font-semibold text-spruce-mist uppercase tracking-wider">
                    <th className="py-2.5 px-3">Deal Name</th>
                    <th className="py-2.5 px-3">Pipeline & Stage</th>
                    <th className="py-2.5 px-3">Max Stage Dwell</th>
                    <th className="py-2.5 px-3">Stage Entered</th>
                    <th className="py-2.5 px-3">Assigned Owner</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-100">
                  {stagnantDeals.map((deal) => {
                    const isBreached = deal.stageDwellStatus === "BREACHED";
                    return (
                      <tr
                        key={deal.id}
                        className="hover:bg-charcoal-mist/40 transition-colors"
                      >
                        <td className="py-3 px-3">
                          <Link
                            href={`/deals/${deal.id}`}
                            className="font-semibold text-spruce-900 hover:text-emerald-700 hover:underline flex items-center gap-1.5"
                          >
                            {deal.name}
                            <ExternalLink className="w-3 h-3 text-spruce-mist" />
                          </Link>
                          {deal.amount !== null && deal.amount !== undefined && (
                            <span className="text-[11px] text-spruce-mist">
                              ${deal.amount.toLocaleString()}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-spruce-700">
                          <div>
                            <span className="font-medium text-spruce-900">
                              {deal.stage?.name || `Stage #${deal.stageId}`}
                            </span>
                            {deal.pipeline && (
                              <div className="text-[11px] text-spruce-mist">
                                {deal.pipeline.name}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-spruce-700 font-medium">
                          {deal.stage?.maxDwellHours ? (
                            <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-[2px] bg-charcoal-mist text-spruce-800 border border-charcoal-200">
                              <Clock className="w-3 h-3 text-spruce-mist" />
                              {deal.stage.maxDwellHours} hrs max
                            </span>
                          ) : (
                            <span className="text-spruce-mist">—</span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-spruce-700">
                          {deal.stageEnteredAt ? (
                            <div>
                              <div>{new Date(deal.stageEnteredAt).toLocaleDateString()}</div>
                              <div className="text-[11px] text-spruce-mist">
                                {new Date(deal.stageEnteredAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </div>
                            </div>
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="py-3 px-3 text-spruce-700">
                          {deal.owner ? (
                            <span>
                              {deal.owner.firstName} {deal.owner.lastName || ""}
                            </span>
                          ) : (
                            <span className="text-spruce-mist italic">Unassigned</span>
                          )}
                        </td>
                        <td className="py-3 px-3">
                          {isBreached ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-[2px] bg-rose-50 text-rose-700 border border-rose-200">
                              <AlertTriangle className="w-3 h-3 text-rose-600" />
                              Breached (Stagnant)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-[2px] bg-amber-50 text-amber-700 border border-amber-200">
                              <Clock className="w-3 h-3 text-amber-600" />
                              Pending
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <Link
                            href={`/deals/${deal.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-spruce-900 hover:text-emerald-700"
                          >
                            Open Deal
                            <ExternalLink className="w-3 h-3" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ================= POLICY FORM MODAL ================= */}
      {isEditing && (
        <div className="fixed inset-0 bg-spruce-950/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-pure-white border border-charcoal-200 rounded-[3px] max-w-2xl w-full p-6 shadow-xl space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-charcoal-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-spruce-900 font-display">
                  {editingId ? "Edit SLA Policy" : "Create New SLA Policy"}
                </h2>
                <p className="text-xs text-spruce-mist mt-0.5">
                  Establish target response times, operating hours, and automatic escalation pathways.
                </p>
              </div>
              <button
                onClick={() => setIsEditing(false)}
                className="text-spruce-mist hover:text-spruce-900 text-lg leading-none p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              {/* Policy Name & Target Minutes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-spruce-900 mb-1">
                    Policy Name *
                  </label>
                  <Input
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Inbound Hot Leads (15m SLA)"
                    className="h-8 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-spruce-900 mb-1">
                    Target First Response Time (minutes) *
                  </label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={1}
                      max={10080}
                      value={formMinutes}
                      onChange={(e) => setFormMinutes(Number(e.target.value))}
                      className="h-8 text-xs font-mono"
                    />
                    <span className="text-spruce-mist text-[11px] shrink-0">
                      ≈ {formatMinutes(formMinutes)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block font-semibold text-spruce-900 mb-1">
                  Description / Purpose
                </label>
                <Input
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Optional notes regarding this SLA requirement"
                  className="h-8 text-xs"
                />
              </div>

              {/* Business Hours & Timezone */}
              <div className="p-3 bg-charcoal-mist/60 border border-charcoal-100 rounded-[2px] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-spruce-900 block">
                      Pause Clock Outside Business Hours
                    </span>
                    <span className="text-[11px] text-spruce-mist">
                      If enabled, countdown halts on weekends, evenings, and holidays.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={formBusinessHoursOnly}
                    onChange={(e) => setFormBusinessHoursOnly(e.target.checked)}
                    className="h-4 w-4 rounded accent-spruce-900 cursor-pointer"
                  />
                </div>

                {formBusinessHoursOnly && (
                  <>
                    <div>
                      <label className="block font-semibold text-spruce-900 mb-1">
                        Operating Timezone
                      </label>
                      <select
                        value={formTimezone}
                        onChange={(e) => setFormTimezone(e.target.value)}
                        className="w-full h-8 px-2.5 rounded-[2px] border border-charcoal-200 bg-pure-white text-xs text-spruce-900"
                      >
                        {TIMEZONES.map((tz) => (
                          <option key={tz} value={tz}>
                            {tz}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Day-by-day table */}
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[11px] font-semibold text-spruce-700 block">
                        Working Hours Schedule:
                      </span>
                      <div className="space-y-1 bg-pure-white p-2.5 border border-charcoal-100 rounded-[2px]">
                        {DAYS_KEY.map((d) => (
                          <div
                            key={d}
                            className="flex items-center justify-between gap-2 py-0.5"
                          >
                            <label className="flex items-center gap-2 cursor-pointer w-28">
                              <input
                                type="checkbox"
                                checked={formWorkingHours[d]?.enabled ?? false}
                                onChange={(e) =>
                                  updateDaySchedule(d, "enabled", e.target.checked)
                                }
                                className="h-3.5 w-3.5 rounded accent-spruce-900"
                              />
                              <span className="text-[11px] font-medium text-spruce-900">
                                {DAY_LABELS[d]}
                              </span>
                            </label>

                            {formWorkingHours[d]?.enabled ? (
                              <div className="flex items-center gap-1.5">
                                <input
                                  type="time"
                                  value={formWorkingHours[d]?.start || "09:00"}
                                  onChange={(e) =>
                                    updateDaySchedule(d, "start", e.target.value)
                                  }
                                  className="h-6 text-[11px] px-1.5 border border-charcoal-200 rounded-[2px]"
                                />
                                <span className="text-spruce-mist text-[10px]">to</span>
                                <input
                                  type="time"
                                  value={formWorkingHours[d]?.end || "18:00"}
                                  onChange={(e) =>
                                    updateDaySchedule(d, "end", e.target.value)
                                  }
                                  className="h-6 text-[11px] px-1.5 border border-charcoal-200 rounded-[2px]"
                                />
                              </div>
                            ) : (
                              <span className="text-[10px] text-spruce-mist italic">
                                Closed (Clock Paused)
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Filtering Criteria */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-spruce-900 mb-1">
                    Applies To Lead Temperatures
                  </label>
                  <div className="flex items-center gap-1.5 mt-1">
                    {(["HOT", "WARM", "COLD"] as const).map((t) => {
                      const sel = formTemperatures.includes(t);
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => toggleTemperature(t)}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-[2px] border transition-colors ${
                            sel
                              ? "bg-spruce-900 text-pure-white border-spruce-900"
                              : "bg-pure-white text-spruce-700 border-charcoal-200 hover:bg-charcoal-mist"
                          }`}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-[10px] text-spruce-mist mt-1 block">
                    Leave unselected to apply to all temperatures.
                  </span>
                </div>

                <div>
                  <label className="block font-semibold text-spruce-900 mb-1">
                    Applies To Inbound Sources
                  </label>
                  <Input
                    value={formSourcesInput}
                    onChange={(e) => setFormSourcesInput(e.target.value)}
                    placeholder="e.g. Website, Inbound Call, Referral"
                    className="h-8 text-xs"
                  />
                  <span className="text-[10px] text-spruce-mist mt-1 block">
                    Comma-separated list (empty = all sources).
                  </span>
                </div>
              </div>

              {/* Escalation User & Default */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block font-semibold text-spruce-900 mb-1">
                    Escalation Manager (Breach Alerts)
                  </label>
                  <SearchableUsereSelect
                    enabled
                    selected={
                      formEscalationUserId
                        ? [
                            {
                              label: formEscalationUserName || "Escalation Manager",
                              value: formEscalationUserId,
                            },
                          ]
                        : []
                    }
                    onSelectionChange={(selected) => {
                      setFormEscalationUserId(selected[0]?.value ? Number(selected[0].value) : null);
                      setFormEscalationUserName(selected[0]?.label || "");
                    }}
                    placeholder="Select manager to notify upon breach…"
                    className="w-full rounded-[2px] text-xs h-8"
                  />
                  <span className="text-[10px] text-spruce-mist mt-1 block">
                    Lead owner is notified automatically; this manager receives escalation alerts.
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block font-semibold text-spruce-900 mb-1">
                      Evaluation Priority (lower runs first)
                    </label>
                    <Input
                      type="number"
                      value={formPriority}
                      onChange={(e) => setFormPriority(Number(e.target.value))}
                      className="h-8 text-xs font-mono"
                    />
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={formIsDefault}
                      onChange={(e) => setFormIsDefault(e.target.checked)}
                      className="h-4 w-4 rounded accent-spruce-900"
                    />
                    <div>
                      <span className="font-semibold text-spruce-900 text-xs block">
                        Default Organization Policy
                      </span>
                      <span className="text-[10.5px] text-spruce-mist">
                        Fallback for any lead not matching custom criteria.
                      </span>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-3 border-t border-charcoal-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(false)}
                className="h-8 text-xs border-charcoal-200"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSavePolicy}
                className="h-8 text-xs bg-spruce-900 hover:bg-spruce-800 text-pure-white"
              >
                {editingId ? "Update Policy" : "Save Policy"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
