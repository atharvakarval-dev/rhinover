"use client";

import { CrmCsv } from "@/components/common/crm-csv";
import React, { useState } from "react";
import { LayoutGrid, List, Archive, UserPlus } from "lucide-react";

import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";
import { TextInputSearch } from "@/components/common/text-input-search";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { LeadKanbanBoard } from "./kanban/lead-kanban-board";
import { LeadListTable } from "./list/lead-list-table";
import { LeadForm } from "@/components/forms/lead-form";
import { useLeadsListApi } from "@/hooks/http-api/leads/useLeadsListApi";
import { useLeadKanbanApi } from "@/hooks/http-api/leads/useLeadKanbanApi";
import {
  LeadStatus,
  LeadTemperature,
  LeadType,
} from "@/services/leads/ileads-service";

import { ViewControls } from "@/components/common/view-controls";
import { FilterGroup, FilterRule, SavedView } from "@/services/search/search-service";

function matchesRule(lead: LeadType, rule: FilterRule): boolean {
  const rawVal = (lead as unknown as Record<string, unknown>)[rule.field];
  const valStr = rawVal === null || rawVal === undefined ? "" : String(rawVal);
  const target = rule.value ?? "";

  switch (rule.operator) {
    case "is_empty":
      return valStr.trim() === "";
    case "is_not_empty":
      return valStr.trim() !== "";
    case "equals":
      return valStr.toLowerCase() === target.toLowerCase();
    case "not_equals":
      return valStr.toLowerCase() !== target.toLowerCase();
    case "contains":
      return valStr.toLowerCase().includes(target.toLowerCase());
    case "not_contains":
      return !valStr.toLowerCase().includes(target.toLowerCase());
    case "greater_than":
      return Number(rawVal) > Number(target);
    case "less_than":
      return Number(rawVal) < Number(target);
    default:
      return true;
  }
}

export const LeadsContainer: React.FC = () => {
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [showArchived, setShowArchived] = useState(false);
  const [search, setSearch] = useState("");
  const [activeView, setActiveView] = useState<SavedView | null>(null);
  const [currentFilters, setCurrentFilters] = useState<FilterGroup>({
    id: "default",
    operator: "AND",
    rules: [],
  });
  const [visibleColumns, setVisibleColumns] = useState<string[]>([
    "leadName",
    "companyName",
    "email",
    "status",
    "leadTemperature",
    "sla",
    "phone",
  ]);

  const activeRules = (currentFilters.rules || []).filter(
    (r): r is FilterRule => {
      if (!("field" in r)) return false;
      if (r.operator === "is_empty" || r.operator === "is_not_empty") return true;
      return r.value !== undefined && r.value !== null && String(r.value).trim() !== "";
    }
  );

  // Extract structured filter rules
  const activeStatusRule = activeRules.find((r) => r.field === "status");
  const activeTempRule = activeRules.find((r) => r.field === "leadTemperature");
  const activeConvertedRule = activeRules.find((r) => r.field === "converted");
  const activeSourceRule = activeRules.find((r) => r.field === "source");

  const filterStatus =
    activeStatusRule?.operator === "equals"
      ? (activeStatusRule.value as LeadStatus)
      : undefined;
  const filterTemp =
    activeTempRule?.operator === "equals"
      ? (activeTempRule.value as LeadTemperature)
      : undefined;
  const filterConverted = activeConvertedRule
    ? activeConvertedRule.value === "true"
    : undefined;
  const filterSource =
    activeSourceRule?.operator === "equals"
      ? activeSourceRule.value
      : undefined;

  const {
    data: listData,
    isLoading: isLoadingList,
    refetch: refetchList,
    isFetching: isFetchingList,
  } = useLeadsListApi({
    search: search || undefined,
    status: filterStatus,
    temperature: filterTemp,
    source: filterSource,
    converted: filterConverted,
    archived: showArchived || undefined,
    take: 50,
  });

  const {
    data: kanbanData,
    isLoading: isLoadingKanban,
    refetch: refetchKanban,
    isFetching: isFetchingKanban,
  } = useLeadKanbanApi();

  const needle = search.trim().toLowerCase();
  const visibleColumnsData = (kanbanData ?? []).map((column) => {
    const items = column.items.filter(
      (lead) =>
        lead &&
        activeRules.every((rule) => matchesRule(lead, rule)) &&
        (!needle ||
          [
            lead.leadName,
            lead.firstName,
            lead.lastName,
            lead.email,
            lead.companyName,
            lead.phone,
          ].some(
            (value) =>
              typeof value === "string" && value.toLowerCase().includes(needle)
          ))
    );
    return { ...column, items, count: items.length };
  });

  const effectiveViewMode = showArchived ? "list" : viewMode;
  const isLoading = effectiveViewMode === "kanban" ? isLoadingKanban : isLoadingList;
  const isRefreshing = isFetchingList || isFetchingKanban;

  const handleRefresh = () => {
    if (effectiveViewMode === "kanban") {
      refetchKanban();
    } else {
      refetchList();
    }
  };

  return (
    <Container className="w-full h-full pb-8">
      <PageHeader
        icon={UserPlus}
        title="Prospect & Lead Funnel"
        badge={
          effectiveViewMode === "kanban"
            ? isLoadingKanban && !kanbanData
              ? "…"
              : visibleColumnsData.reduce((sum, col) => sum + col.count, 0)
            : isLoadingList && !listData
              ? "…"
              : (listData?.total ?? 0)
        }
        description="Capture, qualify, and graduate sales prospects into high-velocity revenue deals."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {/* Active / Archived Toggle */}
            <div className="flex items-center bg-pure-white border border-charcoal-200 p-0.5 rounded-[4px] shadow-xs h-8.5">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowArchived(false)}
                className={`h-7.5 px-2.5 text-xs rounded-[3px] cursor-pointer transition-colors ${
                  !showArchived
                    ? "bg-charcoal-100 text-spruce-950 font-semibold shadow-2xs"
                    : "text-spruce-600 hover:text-spruce-900 hover:bg-transparent"
                }`}
              >
                Active
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setShowArchived(true);
                  setViewMode("list");
                }}
                className={`h-7.5 px-2.5 text-xs rounded-[3px] cursor-pointer gap-1.5 transition-colors ${
                  showArchived
                    ? "bg-charcoal-100 text-spruce-950 font-semibold shadow-2xs"
                    : "text-spruce-600 hover:text-spruce-900 hover:bg-transparent"
                }`}
              >
                <Archive className="size-3" />
                Archived
              </Button>
            </div>

            {!showArchived && (
              <>
                <CrmCsv resource="leads" />
                {/* View Toggle */}
                <div className="flex items-center bg-pure-white border border-charcoal-200 p-0.5 rounded-[4px] shadow-xs h-8.5">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setViewMode("kanban")}
                    className={`h-7.5 px-2.5 text-xs rounded-[3px] cursor-pointer gap-1.5 transition-colors ${
                      viewMode === "kanban"
                        ? "bg-charcoal-100 text-spruce-950 font-semibold shadow-2xs"
                        : "text-spruce-600 hover:text-spruce-900 hover:bg-transparent"
                    }`}
                  >
                    <LayoutGrid className="size-3.5" />
                    Kanban
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setViewMode("list")}
                    className={`h-7.5 px-2.5 text-xs rounded-[3px] cursor-pointer gap-1.5 transition-colors ${
                      viewMode === "list"
                        ? "bg-charcoal-100 text-spruce-950 font-semibold shadow-2xs"
                        : "text-spruce-600 hover:text-spruce-900 hover:bg-transparent"
                    }`}
                  >
                    <List className="size-3.5" />
                    List Table
                  </Button>
                </div>

                {/* Add Lead Form Trigger */}
                <LeadForm triggerButton={true} />
              </>
            )}
          </div>
        }
      />

      {/* ViewControls Bar */}
      {!showArchived && (
        <ViewControls
          objectType="lead"
          activeView={activeView}
          onChangeView={setActiveView}
          currentFilters={currentFilters}
          onChangeFilters={setCurrentFilters}
          visibleColumns={visibleColumns}
          onChangeColumns={setVisibleColumns}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />
      )}

      {/* Quick Search */}
      <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-2.5 mb-4 flex items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <TextInputSearch
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch("")}
            placeholder={
              showArchived
                ? "Search archived leads…"
                : "Search leads by name, email, company…"
            }
          />
        </div>
        <div className="text-xs text-spruce-mist hidden sm:block">
          {showArchived
            ? listData?.total
              ? `${listData.total} archived leads`
              : ""
            : effectiveViewMode === "kanban"
              ? kanbanData
                ? visibleColumnsData.reduce((sum, col) => sum + col.count, 0) +
                  " active leads"
                : ""
              : listData?.total
                ? `${listData.total} leads found`
                : ""}
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="w-full h-96 flex justify-center items-center bg-pure-white border border-charcoal-100 rounded-[2px]">
          <Spinner />
        </div>
      ) : effectiveViewMode === "kanban" ? (
        <div className="h-[calc(100vh-270px)] min-h-[500px] overflow-hidden flex flex-1 flex-grow">
          <LeadKanbanBoard columns={visibleColumnsData} />
        </div>
      ) : (
        <LeadListTable
          leads={listData?.data || []}
          visibleColumns={visibleColumns}
          isArchivedView={showArchived}
        />
      )}
    </Container>
  );
};
