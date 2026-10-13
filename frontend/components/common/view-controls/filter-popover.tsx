"use client";

import React, { useState, useEffect } from "react";
import { Filter, Plus, Trash2, X, Check } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ColumnDefinition } from "./types";
import { FilterGroup, FilterRule } from "@/services/search/search-service";
import { cn } from "@/lib/utils";

interface FilterPopoverProps {
  columns: ColumnDefinition[];
  currentFilters: FilterGroup;
  onApplyFilters: (filters: FilterGroup) => void;
}

const OPERATORS = [
  { value: "equals", label: "is" },
  { value: "not_equals", label: "is not" },
  { value: "contains", label: "contains" },
  { value: "not_contains", label: "does not contain" },
  { value: "greater_than", label: "greater than" },
  { value: "less_than", label: "less than" },
  { value: "is_empty", label: "is empty" },
  { value: "is_not_empty", label: "is not empty" },
];

export function FilterPopover({
  columns,
  currentFilters,
  onApplyFilters,
}: FilterPopoverProps) {
  const [open, setOpen] = useState(false);
  const [rules, setRules] = useState<FilterRule[]>([]);

  // Sync internal rules whenever popover opens or currentFilters change
  useEffect(() => {
    const flatRules = (currentFilters.rules || []).filter(
      (r): r is FilterRule => "field" in r
    );
    setRules(flatRules.length > 0 ? flatRules : []);
  }, [currentFilters, open]);

  const activeCount = (currentFilters.rules || []).filter(
    (r): r is FilterRule => "field" in r
  ).length;

  const addRule = () => {
    const firstCol = columns[0];
    const newRule: FilterRule = {
      id: crypto.randomUUID(),
      field: firstCol?.id || "status",
      operator: firstCol?.options ? "equals" : "contains",
      value: firstCol?.options?.[0]?.value || "",
    };
    setRules([...rules, newRule]);
  };

  const updateRule = (id: string, updates: Partial<FilterRule>) => {
    setRules(
      rules.map((rule) => {
        if (rule.id !== id) return rule;
        const updated = { ...rule, ...updates };
        if (updates.field && updates.field !== rule.field) {
          const col = columns.find((c) => c.id === updates.field);
          if (col?.options) {
            updated.operator = "equals";
            updated.value = col.options[0]?.value || "";
          } else {
            updated.operator = "contains";
            updated.value = "";
          }
        }
        return updated;
      })
    );
  };

  const removeRule = (id: string) => {
    setRules(rules.filter((r) => r.id !== id));
  };

  const handleApply = () => {
    onApplyFilters({
      id: currentFilters.id || crypto.randomUUID(),
      operator: "AND",
      rules: rules.filter((r) => {
        if (["is_empty", "is_not_empty"].includes(r.operator)) return true;
        return r.value !== undefined && r.value !== "";
      }),
    });
    setOpen(false);
  };

  const handleClearAll = () => {
    setRules([]);
    onApplyFilters({
      id: currentFilters.id || crypto.randomUUID(),
      operator: "AND",
      rules: [],
    });
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "h-8 px-2.5 text-xs rounded-[3px] border-charcoal-100 hover:border-spruce-700/30 gap-1.5 transition-colors cursor-pointer",
            activeCount > 0
              ? "bg-spruce-900/5 text-spruce-900 border-spruce-700/40 font-semibold"
              : "bg-pure-white text-spruce-mist hover:text-spruce-900"
          )}
        >
          <Filter className="size-3.5 text-spruce-600" />
          <span>Filter</span>
          {activeCount > 0 && (
            <span className="ml-0.5 inline-flex size-4.5 items-center justify-center rounded-full bg-spruce-900 text-[10px] font-bold text-pure-white">
              {activeCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-[420px] max-w-[95vw] rounded-[4px] border border-charcoal-100 bg-pure-white p-4 shadow-xl z-50"
      >
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-charcoal-100">
          <div className="flex items-center gap-2">
            <Filter className="size-3.5 text-spruce-700" />
            <h4 className="text-xs font-semibold text-spruce-900 uppercase tracking-wider">
              Filter Conditions
            </h4>
          </div>
          {rules.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="text-[11px] text-spruce-mist hover:text-spruce-900 transition-colors cursor-pointer"
            >
              Clear all
            </button>
          )}
        </div>

        {/* Rules List */}
        <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-0.5">
          {rules.length === 0 ? (
            <div className="py-6 text-center text-xs text-spruce-mist border border-dashed border-charcoal-100 rounded-[3px]">
              No active filter conditions.
              <br />
              Click below to filter this view.
            </div>
          ) : (
            rules.map((rule, idx) => {
              const col = columns.find((c) => c.id === rule.field);
              const isUnary = ["is_empty", "is_not_empty"].includes(rule.operator);

              return (
                <div
                  key={rule.id}
                  className="flex items-center gap-1.5 p-1.5 rounded-[3px] bg-charcoal-mist/40 border border-charcoal-100/60"
                >
                  <span className="text-[10px] font-mono text-spruce-400 w-5 text-center shrink-0">
                    {idx === 0 ? "Where" : "And"}
                  </span>

                  {/* Field Selector */}
                  <Select
                    value={rule.field}
                    onValueChange={(val) => updateRule(rule.id, { field: val })}
                  >
                    <SelectTrigger className="h-7.5 text-xs w-28 bg-pure-white rounded-[2px] border-charcoal-100 shrink-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-[3px] border border-charcoal-100 bg-pure-white text-xs max-h-56">
                      {columns.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Operator Selector */}
                  <Select
                    value={rule.operator}
                    onValueChange={(val) => updateRule(rule.id, { operator: val })}
                  >
                    <SelectTrigger className="h-7.5 text-xs w-24 bg-pure-white rounded-[2px] border-charcoal-100 shrink-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-[3px] border border-charcoal-100 bg-pure-white text-xs">
                      {OPERATORS.map((op) => (
                        <SelectItem key={op.value} value={op.value}>
                          {op.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Value Input */}
                  {!isUnary && (
                    <div className="flex-1 min-w-0">
                      {col?.options ? (
                        <Select
                          value={rule.value}
                          onValueChange={(val) => updateRule(rule.id, { value: val })}
                        >
                          <SelectTrigger className="h-7.5 text-xs w-full bg-pure-white rounded-[2px] border-charcoal-100">
                            <SelectValue placeholder="Select..." />
                          </SelectTrigger>
                          <SelectContent className="rounded-[3px] border border-charcoal-100 bg-pure-white text-xs">
                            {col.options.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Input
                          type={col?.type === "number" ? "number" : col?.type === "date" ? "date" : "text"}
                          value={rule.value}
                          onChange={(e) => updateRule(rule.id, { value: e.target.value })}
                          placeholder="Value..."
                          className="h-7.5 text-xs bg-pure-white rounded-[2px] border-charcoal-100 px-2"
                        />
                      )}
                    </div>
                  )}

                  {/* Remove Rule */}
                  <button
                    type="button"
                    onClick={() => removeRule(rule.id)}
                    className="size-7 flex items-center justify-center rounded-[2px] text-spruce-400 hover:text-spruce-900 hover:bg-charcoal-mist transition-colors shrink-0 cursor-pointer"
                  >
                    <Trash2 className="size-3.5 text-[#a83232]" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-between pt-3 mt-3 border-t border-charcoal-100">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={addRule}
            className="h-7.5 px-2 text-xs text-spruce-700 hover:text-spruce-900 gap-1 rounded-[2px] cursor-pointer"
          >
            <Plus className="size-3.5" />
            Add condition
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleApply}
            className="h-7.5 px-3 text-xs bg-spruce-900 text-pure-white hover:bg-spruce-800 rounded-[2px] cursor-pointer gap-1"
          >
            <Check className="size-3" />
            Apply
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
