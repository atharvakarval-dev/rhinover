"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Globe,
  MapPin,
  Users,
  Shuffle,
  Scale,
  ShieldCheck,
  Plus,
  Trash2,
  Edit,
  Play,
  CheckCircle2,
  Sparkles,
  Layers,
  ChevronRight,
  UserCheck,
  RefreshCw,
  Building,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/config/http-api/http-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SearchableUsereSelect } from "@/components/common/searchable-user-select";

export type RoutingStrategy =
  | "ROUND_ROBIN"
  | "LOAD_BALANCED"
  | "MANAGER_DEFAULT";

export interface Territory {
  id: number;
  name: string;
  description: string | null;
  countries: string[];
  postalCodes: string[];
  industries: string[];
  managerId: number | null;
  manager?: {
    id: number;
    firstName: string;
    lastName: string | null;
    email: string;
  } | null;
  memberIds: number[];
  routingStrategy: RoutingStrategy;
  lastAssignedIndex: number;
  isActive: boolean;
  createdAt: string;
}

export interface SalesTeam {
  id: number;
  name: string;
  description: string | null;
  parentTeamId: number | null;
  leaderId: number | null;
  leader?: {
    id: number;
    firstName: string;
    lastName: string | null;
    email: string;
  } | null;
  memberIds: number[];
  members?: {
    id: number;
    firstName: string;
    lastName: string | null;
    email: string;
  }[];
  childTeams?: SalesTeam[];
}

export default function TerritoriesPage() {
  const [activeTab, setActiveTab] = useState<"territories" | "simulator" | "teams">("territories");
  const [territories, setTerritories] = useState<Territory[]>([]);
  const [salesTeams, setSalesTeams] = useState<SalesTeam[]>([]);
  const [hierarchyTree, setHierarchyTree] = useState<SalesTeam[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [territoryModalOpen, setTerritoryModalOpen] = useState(false);
  const [editingTerritory, setEditingTerritory] = useState<Territory | null>(null);

  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<SalesTeam | null>(null);

  // Territory Form State
  const [tName, setTName] = useState("");
  const [tDesc, setTDesc] = useState("");
  const [tCountries, setTCountries] = useState("");
  const [tIndustries, setTIndustries] = useState("");
  const [tManagerId, setTManagerId] = useState<number | null>(null);
  const [tManagerName, setTManagerName] = useState("");
  const [tMemberIds, setTMemberIds] = useState<number[]>([]);
  const [tStrategy, setTStrategy] = useState<RoutingStrategy>("ROUND_ROBIN");
  const [tActive, setTActive] = useState(true);

  // Team Form State
  const [teamName, setTeamName] = useState("");
  const [teamDesc, setTeamDesc] = useState("");
  const [teamLeaderId, setTeamLeaderId] = useState<number | null>(null);
  const [teamLeaderName, setTeamLeaderName] = useState("");
  const [teamParentId, setTeamParentId] = useState<number | null>(null);

  // Simulator State
  const [simCountry, setSimCountry] = useState("United States");
  const [simTerritory, setSimTerritory] = useState("");
  const [simIndustry, setSimIndustry] = useState("Technology");
  const [simLoading, setSimLoading] = useState(false);
  const [simResult, setSimResult] = useState<{
    ownerId: number | null;
    territoryName: string | null;
    strategy: RoutingStrategy | null;
    reason: string;
    assignedUser?: {
      id: number;
      firstName: string;
      lastName: string | null;
      email: string;
    } | null;
  } | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [tRes, teamsRes, treeRes] = await Promise.all([
        api.get<Territory[]>("territories?includeInactive=true"),
        api.get<SalesTeam[]>("territories/sales-teams"),
        api.get<SalesTeam[]>("territories/sales-teams/tree"),
      ]);
      setTerritories(tRes.data || []);
      setSalesTeams(teamsRes.data || []);
      setHierarchyTree(treeRes.data || []);
    } catch {
      toast.error("Failed to load territory and hierarchy data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Open Territory Modal
  const openCreateTerritory = () => {
    setEditingTerritory(null);
    setTName("");
    setTDesc("");
    setTCountries("");
    setTIndustries("");
    setTManagerId(null);
    setTManagerName("");
    setTMemberIds([]);
    setTStrategy("ROUND_ROBIN");
    setTActive(true);
    setTerritoryModalOpen(true);
  };

  const openEditTerritory = (t: Territory) => {
    setEditingTerritory(t);
    setTName(t.name);
    setTDesc(t.description || "");
    setTCountries(t.countries?.join(", ") || "");
    setTIndustries(t.industries?.join(", ") || "");
    setTManagerId(t.managerId);
    setTManagerName(
      t.manager ? `${t.manager.firstName} ${t.manager.lastName || ""}` : ""
    );
    setTMemberIds(t.memberIds || []);
    setTStrategy(t.routingStrategy || "ROUND_ROBIN");
    setTActive(t.isActive);
    setTerritoryModalOpen(true);
  };

  const handleSaveTerritory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tName.trim()) {
      toast.error("Territory name is required");
      return;
    }

    const payload = {
      name: tName.trim(),
      description: tDesc.trim() || undefined,
      countries: tCountries
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      industries: tIndustries
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      managerId: tManagerId || undefined,
      memberIds: tMemberIds,
      routingStrategy: tStrategy,
      isActive: tActive,
    };

    try {
      if (editingTerritory) {
        await api.patch(`territories/${editingTerritory.id}`, payload);
        toast.success("Territory updated successfully");
      } else {
        await api.post("territories", payload);
        toast.success("Territory created successfully");
      }
      setTerritoryModalOpen(false);
      await fetchData();
    } catch {
      toast.error("Failed to save territory");
    }
  };

  const handleDeleteTerritory = async (id: number) => {
    if (!confirm("Are you sure you want to delete this territory?")) return;
    try {
      await api.delete(`territories/${id}`);
      toast.success("Territory deleted");
      await fetchData();
    } catch {
      toast.error("Failed to delete territory");
    }
  };

  // Open Sales Team Modal
  const openCreateTeam = () => {
    setEditingTeam(null);
    setTeamName("");
    setTeamDesc("");
    setTeamLeaderId(null);
    setTeamLeaderName("");
    setTeamParentId(null);
    setTeamModalOpen(true);
  };

  const openEditTeam = (team: SalesTeam) => {
    setEditingTeam(team);
    setTeamName(team.name);
    setTeamDesc(team.description || "");
    setTeamLeaderId(team.leaderId);
    setTeamLeaderName(
      team.leader
        ? `${team.leader.firstName} ${team.leader.lastName || ""}`
        : ""
    );
    setTeamParentId(team.parentTeamId);
    setTeamModalOpen(true);
  };

  const handleSaveTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim()) {
      toast.error("Team name is required");
      return;
    }

    const payload = {
      name: teamName.trim(),
      description: teamDesc.trim() || undefined,
      leaderId: teamLeaderId || undefined,
      parentTeamId: teamParentId || undefined,
    };

    try {
      if (editingTeam) {
        await api.patch(`territories/sales-teams/${editingTeam.id}`, payload);
        toast.success("Sales team updated");
      } else {
        await api.post("territories/sales-teams", payload);
        toast.success("Sales team created");
      }
      setTeamModalOpen(false);
      await fetchData();
    } catch {
      toast.error("Failed to save sales team");
    }
  };

  const handleDeleteTeam = async (id: number) => {
    if (!confirm("Are you sure you want to delete this sales team?")) return;
    try {
      await api.delete(`territories/sales-teams/${id}`);
      toast.success("Sales team deleted");
      await fetchData();
    } catch {
      toast.error("Failed to delete sales team");
    }
  };

  // Simulate Route
  const handleSimulate = async () => {
    setSimLoading(true);
    setSimResult(null);
    try {
      const res = await api.post("territories/simulate-route", {
        country: simCountry.trim() || undefined,
        territory: simTerritory.trim() || undefined,
        industry: simIndustry.trim() || undefined,
      });
      setSimResult(res.data);
    } catch {
      toast.error("Simulation failed");
    } finally {
      setSimLoading(false);
    }
  };

  return (
    <div className="w-full max-w-6xl space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-charcoal-100">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold tracking-wider uppercase bg-emerald-50 text-emerald-800 border border-emerald-200 mb-2">
            <Globe className="size-3.5 text-emerald-700" />
            Phase 2: Sales Ops & Territories
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-spruce-900">
            Territory Routing & Sales Hierarchy
          </h1>
          <p className="text-xs sm:text-sm text-spruce-600 mt-1 max-w-2xl font-normal">
            Automate inbound lead allocation with geographic & industry routing rules, Round-Robin load distribution, and multi-tier sales hierarchy.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === "territories" && (
            <Button
              onClick={openCreateTerritory}
              className="rounded-[2px] h-9 text-xs font-semibold bg-spruce-900 hover:bg-spruce-800 text-pure-white gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="size-3.5" />
              New Territory
            </Button>
          )}
          {activeTab === "teams" && (
            <Button
              onClick={openCreateTeam}
              className="rounded-[2px] h-9 text-xs font-semibold bg-spruce-900 hover:bg-spruce-800 text-pure-white gap-1.5 shadow-xs cursor-pointer"
            >
              <Plus className="size-3.5" />
              New Sales Team
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={fetchData}
            className="rounded-[2px] h-9 text-xs border-charcoal-100 text-spruce-800 hover:bg-charcoal-mist"
          >
            <RefreshCw className="size-3.5" />
          </Button>
        </div>
      </div>

      {/* Snapshot Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="bg-pure-white p-4 rounded-[3px] border border-charcoal-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600">
              Active Territories
            </span>
            <div className="size-6 rounded-[2px] bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Globe className="size-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-spruce-900 mt-2 font-display">
            {territories.filter((t) => t.isActive).length} / {territories.length}
          </div>
          <div className="text-[11px] text-spruce-500 mt-1">
            Rules mapped to geographic & industry pools
          </div>
        </div>

        <div className="bg-pure-white p-4 rounded-[3px] border border-charcoal-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600">
              Assigned Sales Reps
            </span>
            <div className="size-6 rounded-[2px] bg-blue-50 text-blue-700 flex items-center justify-center">
              <Users className="size-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-spruce-900 mt-2 font-display">
            {Array.from(new Set(territories.flatMap((t) => t.memberIds || []))).length}
          </div>
          <div className="text-[11px] text-spruce-500 mt-1">
            Active reps participating in automated pools
          </div>
        </div>

        <div className="bg-pure-white p-4 rounded-[3px] border border-charcoal-100 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600">
              Sales Teams Hierarchy
            </span>
            <div className="size-6 rounded-[2px] bg-purple-50 text-purple-700 flex items-center justify-center">
              <Layers className="size-3.5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-spruce-900 mt-2 font-display">
            {salesTeams.length}
          </div>
          <div className="text-[11px] text-spruce-500 mt-1">
            Structured leadership reporting tiers
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-charcoal-100 pb-0">
        <button
          type="button"
          onClick={() => setActiveTab("territories")}
          className={`text-xs font-semibold pb-2.5 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === "territories"
              ? "border-emerald-600 text-emerald-800"
              : "border-transparent text-spruce-mist hover:text-spruce-900"
          }`}
        >
          <Globe className="size-3.5" />
          Territories & Routing Pools ({territories.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("simulator")}
          className={`text-xs font-semibold pb-2.5 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === "simulator"
              ? "border-emerald-600 text-emerald-800"
              : "border-transparent text-spruce-mist hover:text-spruce-900"
          }`}
        >
          <Play className="size-3.5" />
          Live Route Simulator
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("teams")}
          className={`text-xs font-semibold pb-2.5 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === "teams"
              ? "border-emerald-600 text-emerald-800"
              : "border-transparent text-spruce-mist hover:text-spruce-900"
          }`}
        >
          <Building className="size-3.5" />
          Sales Teams Hierarchy ({salesTeams.length})
        </button>
      </div>

      {/* TAB 1: TERRITORIES LIST */}
      {activeTab === "territories" && (
        <div className="space-y-4">
          {territories.length === 0 ? (
            <div className="bg-pure-white border border-charcoal-100 rounded-[3px] p-8 text-center shadow-xs">
              <Globe className="size-8 text-spruce-mist mx-auto mb-2 opacity-50" />
              <h3 className="text-sm font-semibold text-spruce-900">
                No Territories Configured
              </h3>
              <p className="text-xs text-spruce-500 mt-1 mb-4 max-w-md mx-auto">
                Set up territories to automatically assign incoming leads based on countries, postal codes, or industry categories.
              </p>
              <Button
                onClick={openCreateTerritory}
                className="rounded-[2px] h-8 text-xs font-semibold bg-spruce-900 hover:bg-spruce-800 text-pure-white cursor-pointer"
              >
                <Plus className="size-3 mr-1" />
                Create First Territory
              </Button>
            </div>
          ) : (
            <div className="bg-pure-white border border-charcoal-100 rounded-[3px] shadow-xs overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-charcoal-100 bg-charcoal-mist/50 text-[11px] font-semibold text-spruce-700 uppercase tracking-wider">
                    <th className="py-2.5 px-4">Territory</th>
                    <th className="py-2.5 px-4">Geographic Match</th>
                    <th className="py-2.5 px-4">Routing Strategy</th>
                    <th className="py-2.5 px-4">Manager</th>
                    <th className="py-2.5 px-4">Reps Pool</th>
                    <th className="py-2.5 px-4 text-center">Status</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-100">
                  {territories.map((t) => (
                    <tr key={t.id} className="hover:bg-charcoal-mist/30 transition-colors">
                      <td className="py-3 px-4 font-medium text-spruce-900">
                        <div className="font-semibold text-spruce-900">{t.name}</div>
                        {t.description && (
                          <div className="text-[11px] text-spruce-500 mt-0.5 max-w-xs truncate">
                            {t.description}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        {t.countries && t.countries.length > 0 ? (
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {t.countries.map((c) => (
                              <span
                                key={c}
                                className="inline-block px-1.5 py-0.5 rounded-[2px] bg-charcoal-mist text-spruce-800 text-[10.5px] border border-charcoal-100 font-mono"
                              >
                                {c}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-spruce-mist text-[11px] italic">
                            All Countries (Global)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-blue-50 text-blue-700 border border-blue-200 text-[10.5px] font-semibold">
                          {t.routingStrategy === "ROUND_ROBIN" && (
                            <>
                              <Shuffle className="size-3" />
                              Round Robin
                            </>
                          )}
                          {t.routingStrategy === "LOAD_BALANCED" && (
                            <>
                              <Scale className="size-3" />
                              Load Balanced
                            </>
                          )}
                          {t.routingStrategy === "MANAGER_DEFAULT" && (
                            <>
                              <UserCheck className="size-3" />
                              Manager Default
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-spruce-800">
                        {t.manager ? (
                          <span className="font-medium">
                            {t.manager.firstName} {t.manager.lastName || ""}
                          </span>
                        ) : (
                          <span className="text-spruce-mist italic">Unassigned</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-purple-50 text-purple-700 border border-purple-200 text-[11px] font-semibold">
                          <Users className="size-3" />
                          {t.memberIds?.length || 0} Reps
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-block size-2 rounded-full ${
                            t.isActive ? "bg-emerald-500 ring-2 ring-emerald-200" : "bg-gray-300"
                          }`}
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditTerritory(t)}
                            className="size-7 p-0 text-spruce-700 hover:text-spruce-900 hover:bg-charcoal-mist"
                          >
                            <Edit className="size-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteTerritory(t.id)}
                            className="size-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: LIVE ROUTE SIMULATOR */}
      {activeTab === "simulator" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-5 bg-pure-white border border-charcoal-100 rounded-[3px] p-5 shadow-xs space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-spruce-900 flex items-center gap-1.5">
                <Play className="size-4 text-emerald-600" />
                Simulate Lead Ingestion
              </h2>
              <p className="text-xs text-spruce-500 mt-1">
                Enter simulated lead traits to test how the routing engine assigns territories and selects sales representatives.
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-spruce-700 mb-1">
                  Country / Region
                </label>
                <Input
                  value={simCountry}
                  onChange={(e) => setSimCountry(e.target.value)}
                  placeholder="e.g. United States, Canada, Germany"
                  className="rounded-[2px] h-8 text-xs border-charcoal-100"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-spruce-700 mb-1">
                  Territory Hint (Optional)
                </label>
                <Input
                  value={simTerritory}
                  onChange={(e) => setSimTerritory(e.target.value)}
                  placeholder="e.g. North America, EMEA"
                  className="rounded-[2px] h-8 text-xs border-charcoal-100"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-spruce-700 mb-1">
                  Industry Category (Optional)
                </label>
                <Input
                  value={simIndustry}
                  onChange={(e) => setSimIndustry(e.target.value)}
                  placeholder="e.g. Technology, Healthcare, Finance"
                  className="rounded-[2px] h-8 text-xs border-charcoal-100"
                />
              </div>

              <Button
                onClick={handleSimulate}
                disabled={simLoading}
                className="w-full rounded-[2px] h-9 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-pure-white mt-2 cursor-pointer shadow-xs"
              >
                {simLoading ? "Evaluating Rules…" : "Execute Routing Test"}
              </Button>
            </div>
          </div>

          <div className="md:col-span-7">
            {simResult ? (
              <div className="bg-pure-white border border-charcoal-100 rounded-[3px] p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b border-charcoal-100 pb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-spruce-900 flex items-center gap-1.5">
                    <CheckCircle2 className="size-4 text-emerald-600" />
                    Routing Decision Computed
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-[2px] bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {simResult.territoryName ? "MATCH CONFIRMED" : "NO TERRITORY MATCH"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-[2px] bg-charcoal-mist/40 border border-charcoal-100">
                    <div className="text-[11px] text-spruce-mist">Assigned Territory</div>
                    <div className="text-sm font-bold text-spruce-900 mt-0.5">
                      {simResult.territoryName || "None"}
                    </div>
                  </div>

                  <div className="p-3 rounded-[2px] bg-charcoal-mist/40 border border-charcoal-100">
                    <div className="text-[11px] text-spruce-mist">Allocation Strategy</div>
                    <div className="text-sm font-bold text-spruce-900 mt-0.5">
                      {simResult.strategy || "None"}
                    </div>
                  </div>
                </div>

                <div className="p-4 rounded-[2px] bg-emerald-50/50 border border-emerald-200/60">
                  <div className="text-[11px] font-semibold text-emerald-900 mb-1">
                    Assigned Sales Representative
                  </div>
                  {simResult.assignedUser ? (
                    <div className="flex items-center gap-3 mt-2">
                      <div className="size-8 rounded-full bg-emerald-700 text-pure-white font-bold text-xs flex items-center justify-center">
                        {simResult.assignedUser.firstName?.[0]}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-spruce-900">
                          {simResult.assignedUser.firstName}{" "}
                          {simResult.assignedUser.lastName || ""}
                        </div>
                        <div className="text-[11px] text-spruce-500 font-mono">
                          {simResult.assignedUser.email}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-spruce-600 italic">
                      No representative assigned (Defaulting to lead creator)
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-[2px] bg-charcoal-mist border border-charcoal-100 text-[11px] font-mono text-spruce-700">
                  <span className="font-semibold text-spruce-900">Logic Trace:</span>{" "}
                  {simResult.reason}
                </div>
              </div>
            ) : (
              <div className="bg-pure-white border border-charcoal-100 rounded-[3px] p-8 text-center shadow-xs">
                <Sparkles className="size-8 text-spruce-mist mx-auto mb-2 opacity-40" />
                <h3 className="text-xs font-semibold text-spruce-900">
                  Ready to Simulate
                </h3>
                <p className="text-[11px] text-spruce-500 mt-1 max-w-sm mx-auto">
                  Click &quot;Execute Routing Test&quot; on the left to see which territory and rep would be picked based on current rules.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SALES TEAMS & HIERARCHY */}
      {activeTab === "teams" && (
        <div className="space-y-4">
          {salesTeams.length === 0 ? (
            <div className="bg-pure-white border border-charcoal-100 rounded-[3px] p-8 text-center shadow-xs">
              <Building className="size-8 text-spruce-mist mx-auto mb-2 opacity-50" />
              <h3 className="text-sm font-semibold text-spruce-900">
                No Sales Teams Defined
              </h3>
              <p className="text-xs text-spruce-500 mt-1 mb-4 max-w-md mx-auto">
                Organize your sales organization into reporting lines (e.g., VP of Sales → Regional Sales Directors → Territory Leads → Account Executives).
              </p>
              <Button
                onClick={openCreateTeam}
                className="rounded-[2px] h-8 text-xs font-semibold bg-spruce-900 hover:bg-spruce-800 text-pure-white cursor-pointer"
              >
                <Plus className="size-3 mr-1" />
                Create Sales Team
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {salesTeams.map((team) => (
                <div
                  key={team.id}
                  className="bg-pure-white border border-charcoal-100 rounded-[3px] p-4 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-spruce-900">{team.name}</h4>
                      {team.description && (
                        <p className="text-[11px] text-spruce-500 mt-0.5">
                          {team.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditTeam(team)}
                        className="size-7 p-0 text-spruce-700 hover:bg-charcoal-mist"
                      >
                        <Edit className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteTeam(team.id)}
                        className="size-7 p-0 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="text-xs space-y-2 pt-1 border-t border-charcoal-100">
                    <div className="flex items-center justify-between">
                      <span className="text-spruce-mist text-[11px]">Team Leader</span>
                      <span className="font-semibold text-spruce-900">
                        {team.leader
                          ? `${team.leader.firstName} ${team.leader.lastName || ""}`
                          : "Unassigned"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-spruce-mist text-[11px]">Reports To</span>
                      <span className="font-medium text-spruce-800">
                        {team.parentTeamId
                          ? salesTeams.find((st) => st.id === team.parentTeamId)?.name || `Team #${team.parentTeamId}`
                          : "Top Level"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL: CREATE / EDIT TERRITORY */}
      {territoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-pure-white rounded-[4px] border border-charcoal-100 shadow-xl w-full max-w-lg p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-charcoal-100 pb-3">
              <h3 className="text-sm font-bold text-spruce-900">
                {editingTerritory ? "Edit Territory" : "Create Territory"}
              </h3>
              <button
                type="button"
                onClick={() => setTerritoryModalOpen(false)}
                className="text-spruce-mist hover:text-spruce-900 text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveTerritory} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-spruce-700 mb-1">
                  Territory Name *
                </label>
                <Input
                  value={tName}
                  onChange={(e) => setTName(e.target.value)}
                  placeholder="e.g. North America - Enterprise"
                  className="rounded-[2px] h-8 text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-spruce-700 mb-1">
                  Description
                </label>
                <Input
                  value={tDesc}
                  onChange={(e) => setTDesc(e.target.value)}
                  placeholder="Target geography and scope"
                  className="rounded-[2px] h-8 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-spruce-700 mb-1">
                  Matched Countries (comma-separated)
                </label>
                <Input
                  value={tCountries}
                  onChange={(e) => setTCountries(e.target.value)}
                  placeholder="e.g. United States, Canada, US, CA"
                  className="rounded-[2px] h-8 text-xs"
                />
                <span className="text-[10.5px] text-spruce-500 mt-0.5 block">
                  Leads with matching country traits will automatically map to this territory.
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-spruce-700 mb-1">
                  Industry Focus (comma-separated)
                </label>
                <Input
                  value={tIndustries}
                  onChange={(e) => setTIndustries(e.target.value)}
                  placeholder="e.g. Technology, SaaS, Healthcare"
                  className="rounded-[2px] h-8 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-spruce-700 mb-1">
                    Routing Strategy
                  </label>
                  <select
                    value={tStrategy}
                    onChange={(e) => setTStrategy(e.target.value as RoutingStrategy)}
                    className="w-full text-xs h-8 px-2 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600"
                  >
                    <option value="ROUND_ROBIN">Round Robin</option>
                    <option value="LOAD_BALANCED">Load Balanced (Active Leads)</option>
                    <option value="MANAGER_DEFAULT">Manager Default</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-spruce-700 mb-1">
                    Territory Manager
                  </label>
                  <SearchableUsereSelect
                    enabled
                    selected={
                      tManagerId
                        ? [
                            {
                              label: tManagerName || "Territory Manager",
                              value: tManagerId,
                            },
                          ]
                        : []
                    }
                    onSelectionChange={(selected) => {
                      setTManagerId(selected[0]?.value ? Number(selected[0].value) : null);
                      setTManagerName(selected[0]?.label || "");
                    }}
                    placeholder="Assign Manager..."
                    className="w-full rounded-[2px] text-xs h-8"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="territoryActiveCheck"
                  checked={tActive}
                  onChange={(e) => setTActive(e.target.checked)}
                  className="size-4 rounded-[2px] border-charcoal-100 text-spruce-900"
                />
                <label
                  htmlFor="territoryActiveCheck"
                  className="text-xs font-medium text-spruce-800 cursor-pointer"
                >
                  Active Territory (Eligible for auto-routing)
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-charcoal-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setTerritoryModalOpen(false)}
                  className="rounded-[2px] h-8 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="rounded-[2px] h-8 text-xs bg-spruce-900 hover:bg-spruce-800 text-pure-white font-medium px-4"
                >
                  {editingTerritory ? "Update Territory" : "Save Territory"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CREATE / EDIT SALES TEAM */}
      {teamModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-pure-white rounded-[4px] border border-charcoal-100 shadow-xl w-full max-w-md p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-charcoal-100 pb-3">
              <h3 className="text-sm font-bold text-spruce-900">
                {editingTeam ? "Edit Sales Team" : "Create Sales Team"}
              </h3>
              <button
                type="button"
                onClick={() => setTeamModalOpen(false)}
                className="text-spruce-mist hover:text-spruce-900 text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveTeam} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-spruce-700 mb-1">
                  Team Name *
                </label>
                <Input
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. Enterprise Outbound Team"
                  className="rounded-[2px] h-8 text-xs"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-spruce-700 mb-1">
                  Description
                </label>
                <Input
                  value={teamDesc}
                  onChange={(e) => setTeamDesc(e.target.value)}
                  placeholder="Team scope and accounts"
                  className="rounded-[2px] h-8 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-spruce-700 mb-1">
                  Team Leader / Manager
                </label>
                <SearchableUsereSelect
                  enabled
                  selected={
                    teamLeaderId
                      ? [
                          {
                            label: teamLeaderName || "Team Leader",
                            value: teamLeaderId,
                          },
                        ]
                      : []
                  }
                  onSelectionChange={(selected) => {
                    setTeamLeaderId(selected[0]?.value ? Number(selected[0].value) : null);
                    setTeamLeaderName(selected[0]?.label || "");
                  }}
                  placeholder="Assign Leader..."
                  className="w-full rounded-[2px] text-xs h-8"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-spruce-700 mb-1">
                  Parent Team (Reports to)
                </label>
                <select
                  value={teamParentId ?? ""}
                  onChange={(e) =>
                    setTeamParentId(e.target.value ? Number(e.target.value) : null)
                  }
                  className="w-full text-xs h-8 px-2 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-900 focus:outline-none focus:border-spruce-600"
                >
                  <option value="">None (Top-Level Team)</option>
                  {salesTeams
                    .filter((st) => !editingTeam || st.id !== editingTeam.id)
                    .map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-charcoal-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setTeamModalOpen(false)}
                  className="rounded-[2px] h-8 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="rounded-[2px] h-8 text-xs bg-spruce-900 hover:bg-spruce-800 text-pure-white font-medium px-4"
                >
                  {editingTeam ? "Update Team" : "Save Team"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
