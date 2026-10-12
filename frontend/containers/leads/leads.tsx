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

export const LeadsContainer: React.FC = () => {
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("");
  const [selectedTemp, setSelectedTemp] = useState<string>("");

  const {
    data: listData,
    isLoading: isLoadingList,
  } = useLeadsListApi({
    search: search || undefined,
    status: (selectedStatus as LeadStatus) || undefined,
    temperature: (selectedTemp as LeadTemperature) || undefined,
    take: 50,
  });

  const {
    data: kanbanData,
    isLoading: isLoadingKanban,
  } = useLeadKanbanApi();

  const isLoading = viewMode === "kanban" ? isLoadingKanban : isLoadingList;

  return (
    <Container className="w-full h-full pb-8">
      {/* Page Title & Context */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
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

      {/* Toolbar Controls */}
      <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-3 mb-6 flex flex-col md:flex-row items-center gap-3">
        {/* Search */}
        <div className="w-full md:w-1/3">
          <TextInputSearch
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch("")}
            placeholder="Search leads by name, email, company…"
          />
        </div>

        {/* Filters */}
        <div className="w-full md:w-2/3 flex items-center justify-end gap-2">
          {/* Status filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-800 focus:outline-none focus:border-spruce-600"
          >
            <option value="">All Statuses</option>
            <option value="NEW">New</option>
            <option value="CONTACTED">Contacted</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="QUALIFIED">Qualified</option>
            <option value="UNQUALIFIED">Unqualified</option>
            <option value="LOST">Lost</option>
          </select>

          {/* Temperature filter */}
          <select
            value={selectedTemp}
            onChange={(e) => setSelectedTemp(e.target.value)}
            className="text-xs h-9 px-3 border border-charcoal-100 rounded-[2px] bg-pure-white text-spruce-800 focus:outline-none focus:border-spruce-600"
          >
            <option value="">All Temperatures</option>
            <option value="HOT">Hot</option>
            <option value="WARM">Warm</option>
            <option value="COLD">Cold</option>
          </select>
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
        <LeadListTable leads={listData?.data || []} />
      )}
    </Container>
  );
};
