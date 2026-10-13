"use client";

import React, { useState } from "react";
import { Columns3, Check, RotateCcw } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ColumnDefinition } from "./types";
import { cn } from "@/lib/utils";

interface ColumnSettingsPopoverProps {
  allColumns: ColumnDefinition[];
  visibleColumns: string[];
  defaultColumns: string[];
  onChangeColumns: (columns: string[]) => void;
}

export function ColumnSettingsPopover({
  allColumns,
  visibleColumns,
  defaultColumns,
  onChangeColumns,
}: ColumnSettingsPopoverProps) {
  const [open, setOpen] = useState(false);

  const toggleColumn = (colId: string) => {
    if (visibleColumns.includes(colId)) {
      if (visibleColumns.length <= 1) return; // Keep at least one column
      onChangeColumns(visibleColumns.filter((c) => c !== colId));
    } else {
      onChangeColumns([...visibleColumns, colId]);
    }
  };

  const resetToDefault = () => {
    onChangeColumns(defaultColumns);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="h-8 px-2.5 text-xs rounded-[3px] border-charcoal-100 hover:border-spruce-700/30 bg-pure-white text-spruce-mist hover:text-spruce-900 gap-1.5 transition-colors cursor-pointer"
        >
          <Columns3 className="size-3.5 text-spruce-600" />
          <span>Columns</span>
          <span className="text-[10px] text-spruce-400 font-mono">
            ({visibleColumns.length}/{allColumns.length})
          </span>
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-56 rounded-[4px] border border-charcoal-100 bg-pure-white p-3 shadow-xl z-50"
      >
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-charcoal-100">
          <h4 className="text-xs font-semibold text-spruce-900 uppercase tracking-wider">
            Visible Columns
          </h4>
          <button
            type="button"
            onClick={resetToDefault}
            title="Reset to default columns"
            className="flex items-center gap-1 text-[11px] text-spruce-mist hover:text-spruce-900 transition-colors cursor-pointer"
          >
            <RotateCcw className="size-3" />
            <span>Reset</span>
          </button>
        </div>

        <div className="space-y-1 max-h-56 overflow-y-auto pr-0.5">
          {allColumns.map((col) => {
            const isVisible = visibleColumns.includes(col.id);
            return (
              <label
                key={col.id}
                onClick={() => toggleColumn(col.id)}
                className={cn(
                  "flex items-center justify-between px-2 py-1.5 rounded-[2px] text-xs cursor-pointer select-none transition-colors",
                  isVisible
                    ? "bg-charcoal-mist/40 text-spruce-900 font-medium"
                    : "text-spruce-mist hover:bg-charcoal-mist/20"
                )}
              >
                <span className="truncate">{col.label}</span>
                <div
                  className={cn(
                    "size-4 rounded-[2px] border flex items-center justify-center transition-colors",
                    isVisible
                      ? "bg-spruce-900 border-spruce-900 text-pure-white"
                      : "border-charcoal-200 bg-pure-white"
                  )}
                >
                  {isVisible && <Check className="size-3" />}
                </div>
              </label>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
