"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { LeadCard } from "./lead-card";
import { LeadForm } from "@/components/forms/lead-form";
import {
  LeadKanbanColumnType,
  LeadStatus,
  LeadType,
} from "@/services/leads/ileads-service";
import { Button } from "@/components/ui/button";

export interface LeadKanbanBoardProps {
  columns: LeadKanbanColumnType[];
  isLoading?: boolean;
}

const statusDisplayConfig: Record<
  LeadStatus,
  { label: string; headerColor: string; pillColor: string }
> = {
  NEW: {
    label: "New Leads",
    headerColor: "text-blue-900",
    pillColor: "bg-blue-100 text-blue-800 border-blue-200",
  },
  CONTACTED: {
    label: "Contacted",
    headerColor: "text-amber-900",
    pillColor: "bg-amber-100 text-amber-800 border-amber-200",
  },
  IN_PROGRESS: {
    label: "In Progress",
    headerColor: "text-purple-900",
    pillColor: "bg-purple-100 text-purple-800 border-purple-200",
  },
  QUALIFIED: {
    label: "Qualified",
    headerColor: "text-emerald-900",
    pillColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
  },
  UNQUALIFIED: {
    label: "Unqualified",
    headerColor: "text-gray-900",
    pillColor: "bg-gray-100 text-gray-800 border-gray-200",
  },
  LOST: {
    label: "Lost",
    headerColor: "text-red-900",
    pillColor: "bg-red-100 text-red-800 border-red-200",
  },
};

export const LeadKanbanBoard: React.FC<LeadKanbanBoardProps> = ({
  columns,
  isLoading,
}) => {
  const [activeFormStatus, setActiveFormStatus] = useState<LeadStatus | null>(
    null,
  );

  return (
    <div className="w-full h-full overflow-x-auto pb-4">
      <div className="flex gap-3 min-w-max h-full">
        {columns.map((col) => {
          const config =
            statusDisplayConfig[col.status as LeadStatus] ||
            statusDisplayConfig["NEW"];

          return (
            <div
              key={col.status}
              className="w-72 sm:w-80 bg-charcoal-mist border border-charcoal-100 rounded-[3px] flex flex-col max-h-full overflow-hidden"
            >
              {/* Column Header */}
              <div className="bg-pure-white border-b border-charcoal-100 px-3 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-spruce-900">
                    {config.label}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded-[2px] border ${config.pillColor}`}
                  >
                    {col.count}
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setActiveFormStatus(col.status)}
                  className="size-6 p-0 rounded-full hover:bg-charcoal-mist text-spruce-900 cursor-pointer"
                  title={`Add ${config.label}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>

              {/* Cards List */}
              <div className="p-2 space-y-2 overflow-y-auto flex-1 min-h-[150px]">
                {col.items.length === 0 ? (
                  <div className="h-28 border border-dashed border-charcoal-200 rounded-[2px] flex flex-col items-center justify-center text-center p-3">
                    <p className="text-[11px] text-spruce-mist">
                      No leads in this stage
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveFormStatus(col.status)}
                      className="text-[10.5px] font-medium text-emerald-700 hover:underline mt-1 cursor-pointer"
                    >
                      + Add Lead
                    </button>
                  </div>
                ) : (
                  col.items.map((lead) => (
                    <LeadCard key={lead.id} lead={lead} />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Add Modal per Column */}
      {activeFormStatus && (
        <LeadForm
          open={true}
          defaultStatus={activeFormStatus}
          onClose={() => setActiveFormStatus(null)}
          triggerButton={false}
        />
      )}
    </div>
  );
};
