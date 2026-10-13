"use client";

import React, { useState } from "react";
import { LayoutGrid, List, Search, Filter } from "lucide-react";

import { Container } from "@/components/common/container";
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
} from "@/services/leads/ileads-service";

import { ViewControls } from "@/components/common/view-controls";
import { FilterGroup, FilterRule, SavedView } from "@/services/search/search-service";

export const LeadsContainer: React.FC = () => {
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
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
    "phone",
  ]);

  // Extract structured filter rules
  const activeStatusRule = (currentFilters.rules || []).find(
    (r): r is FilterRule => "field" in r && r.field === "status"
  );
  const activeTempRule = (currentFilters.rules || []).find(
    (r): r is FilterRule => "field" in r && r.field === "leadTemperature"
  );
  const activeConvertedRule = (currentFilters.rules || []).find(
    (r): r is FilterRule => "field" in r && r.field === "converted"
  );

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

  const {
    data: listData,
    isLoading: isLoadingList,
    refetch: refetchList,
    isFetching: isFetchingList,
  } = useLeadsListApi({
    search: search || undefined,
    status: filterStatus,
    temperature: filterTemp,
    converted: filterConverted,
    take: 50,
  });

  const {
    data: kanbanData,
    isLoading: isLoadingKanban,
    refetch: refetchKanban,
    isFetching: isFetchingKanban,
  } = useLeadKanbanApi();

  const isLoading = viewMode === "kanban" ? isLoadingKanban : isLoadingList;
  const isRefreshing = isFetchingList || isFetchingKanban;

  const handleRefresh = () => {
    if (viewMode === "kanban") {
      refetchKanban();
    } else {
      refetchList();
    }
  };

  return (
    <Container className="w-full h-full pb-8">
      {/* Page Title & Context */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-[475] tracking-tight text-spruce-900 leading-tight">
            Prospect & <span className="text-[#863d1c]">Lead Funnel</span>
          </h1>
          <p className="text-xs sm:text-sm font-[475] text-spruce-mist mt-1">
            Capture, qualify, and graduate sales prospects into high-velocity
            revenue deals.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div className="flex items-center bg-pure-white border border-charcoal-100 p-0.5 rounded-[2px]">
            <Button
              size="sm"
              variant={viewMode === "kanban" ? "outline" : "ghost"}
              onClick={() => setViewMode("kanban")}
              className={`h-7 px-2.5 text-xs rounded-[2px] cursor-pointer gap-1.5 ${
                viewMode === "kanban"
                  ? "bg-charcoal-mist text-spruce-900 font-semibold"
                  : "text-spruce-mist hover:text-spruce-900 border-transparent"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Kanban
            </Button>
            <Button
              size="sm"
              variant={viewMode === "list" ? "outline" : "ghost"}
              onClick={() => setViewMode("list")}
              className={`h-7 px-2.5 text-xs rounded-[2px] cursor-pointer gap-1.5 ${
                viewMode === "list"
                  ? "bg-charcoal-mist text-spruce-900 font-semibold"
                  : "text-spruce-mist hover:text-spruce-900 border-transparent"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              List Table
            </Button>
          </div>

          {/* Add Lead Form Trigger */}
          <LeadForm triggerButton={true} />
        </div>
      </div>

      {/* ViewControls Bar */}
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

      {/* Quick Search */}
      <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-2.5 mb-4 flex items-center justify-between gap-3">
        <div className="w-full sm:w-80">
          <TextInputSearch
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch("")}
            placeholder="Search leads by name, email, company…"
          />
        </div>
        <div className="text-xs text-spruce-mist hidden sm:block">
          {listData?.total ? `${listData.total} leads found` : ""}
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="w-full h-96 flex justify-center items-center bg-pure-white border border-charcoal-100 rounded-[2px]">
          <Spinner />
        </div>
      ) : viewMode === "kanban" ? (
        <div className="h-[calc(100vh-270px)] min-h-[500px] overflow-hidden flex flex-1 flex-grow">
          <LeadKanbanBoard columns={kanbanData || []} />
        </div>
      ) : (
        <LeadListTable
          leads={listData?.data || []}
          visibleColumns={visibleColumns}
        />
      )}
    </Container>
  );
};
