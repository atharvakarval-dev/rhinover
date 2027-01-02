"use client";

import React, { useState, useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronDown,
  Bookmark,
  Check,
  Plus,
  Trash2,
  RefreshCw,
  SlidersHorizontal,
  X,
  Layers,
  Sparkles,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  FilterGroup,
  FilterRule,
  SavedView,
  fetchSavedViews,
  deleteSavedView,
} from "@/services/search/search-service";
import { ENTITY_VIEW_CONFIGS } from "./types";
import { FilterPopover } from "./filter-popover";
import { ColumnSettingsPopover } from "./column-settings-popover";
import { SaveViewModal } from "./save-view-modal";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface ViewControlsProps {
  objectType: SavedView["objectType"];
  activeView: SavedView | null;
  onChangeView: (view: SavedView) => void;
  currentFilters: FilterGroup;
  onChangeFilters: (filters: FilterGroup) => void;
  visibleColumns: string[];
  onChangeColumns: (columns: string[]) => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function ViewControls({
  objectType,
  activeView,
  onChangeView,
  currentFilters,
  onChangeFilters,
  visibleColumns,
  onChangeColumns,
  onRefresh,
  isRefreshing,
}: ViewControlsProps) {
  const queryClient = useQueryClient();
  const config = ENTITY_VIEW_CONFIGS[objectType];
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const hasAutoSelectedRef = useRef<string | null>(null);

  // Fetch all saved views for this object type
  const { data: views = [], isLoading } = useQuery({
    queryKey: ["saved-views", objectType],
    queryFn: () => fetchSavedViews(objectType),
  });

  // Automatically select the default view once per objectType mount
  useEffect(() => {
    if (hasAutoSelectedRef.current === objectType) return;
    if (!activeView && views.length > 0) {
      hasAutoSelectedRef.current = objectType;
      const defaultView = views.find((v) => v.isDefault) || views[0];
      onChangeView(defaultView);
      if (defaultView.columns?.length) {
        onChangeColumns(defaultView.columns);
      }
      if (defaultView.filters) {
        onChangeFilters(defaultView.filters);
      }
    }
  }, [views, activeView, objectType]);

  const standardViews = views.filter((v) => v.isStandard);
  const customViews = views.filter((v) => !v.isStandard);

  const handleSelectView = (view: SavedView) => {
    onChangeView(view);
    if (view.columns?.length) {
      onChangeColumns(view.columns);
    }
    if (view.filters) {
      onChangeFilters(view.filters);
    } else {
      onChangeFilters({ id: crypto.randomUUID(), operator: "AND", rules: [] });
    }
  };

  const handleDeleteView = async (e: React.MouseEvent, viewId: number) => {
    e.stopPropagation();
    try {
      await deleteSavedView(viewId);
      toast.success("View deleted");
      await queryClient.invalidateQueries({ queryKey: ["saved-views"] });
      if (activeView?.id === viewId && views.length > 1) {
        const fallback = views.find((v) => v.id !== viewId) || views[0];
        handleSelectView(fallback);
      }
    } catch {
      toast.error("Failed to delete view");
    }
  };

  const activeRules = (currentFilters.rules || []).filter(
    (r): r is FilterRule => {
      if (!("field" in r)) return false;
      if (r.operator === "is_empty" || r.operator === "is_not_empty") return true;
      return r.value !== undefined && r.value !== null && String(r.value).trim() !== "";
    }
  );

  const removeFilterRule = (ruleId: string) => {
    onChangeFilters({
      ...currentFilters,
      rules: currentFilters.rules.filter(
        (r) => !("field" in r) || r.id !== ruleId
      ),
    });
  };

  const clearAllFilters = () => {
    onChangeFilters({
      id: currentFilters.id || crypto.randomUUID(),
      operator: "AND",
      rules: [],
    });
  };

  return (
    <div className="space-y-2 mb-4">
      {/* Main Controls Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 bg-pure-white border border-charcoal-100 rounded-[3px] px-3 py-2 shadow-2xs">
        {/* Left Side: View Selector Breadcrumbs */}
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-xs font-medium text-spruce-mist select-none">
            {config.title}
          </span>
          <span className="text-xs text-charcoal-300 select-none">/</span>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="group flex items-center gap-1.5 px-2 py-1 rounded-[3px] hover:bg-charcoal-mist/60 text-xs font-semibold text-spruce-900 transition-colors cursor-pointer outline-hidden"
              >
                <Layers className="size-3.5 text-spruce-700" />
                <span className="truncate max-w-[180px] sm:max-w-[260px]">
                  {activeView?.name || (isLoading ? "Loading views..." : "All Records")}
                </span>
                <ChevronDown className="size-3 text-spruce-400 group-hover:text-spruce-900 transition-colors" />
              </button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="start"
              className="w-64 rounded-[4px] border border-charcoal-100 bg-pure-white p-1.5 shadow-xl z-50 text-xs"
            >
              {standardViews.length > 0 && (
                <>
                  <DropdownMenuLabel className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-spruce-400">
                    Standard Views
                  </DropdownMenuLabel>
                  {standardViews.map((view) => {
                    const isSelected = activeView?.id === view.id;
                    return (
                      <DropdownMenuItem
                        key={view.id}
                        onClick={() => handleSelectView(view)}
                        className={cn(
                          "flex items-center justify-between px-2.5 py-1.5 rounded-[2px] cursor-pointer text-xs",
                          isSelected
                            ? "bg-charcoal-mist font-semibold text-spruce-950"
                            : "hover:bg-charcoal-mist/50 text-spruce-800"
                        )}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <Sparkles className="size-3 text-spruce-500 shrink-0" />
                          <span className="truncate">{view.name}</span>
                        </div>
                        {isSelected && <Check className="size-3.5 text-spruce-900 shrink-0" />}
                      </DropdownMenuItem>
                    );
                  })}
                </>
              )}

              {customViews.length > 0 && (
                <>
                  <DropdownMenuSeparator className="my-1 bg-charcoal-100" />
                  <DropdownMenuLabel className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-spruce-400">
                    Custom Views
                  </DropdownMenuLabel>
                  {customViews.map((view) => {
                    const isSelected = activeView?.id === view.id;
                    return (
                      <DropdownMenuItem
                        key={view.id}
                        onClick={() => handleSelectView(view)}
                        className={cn(
                          "group flex items-center justify-between px-2.5 py-1.5 rounded-[2px] cursor-pointer text-xs",
                          isSelected
                            ? "bg-charcoal-mist font-semibold text-spruce-950"
                            : "hover:bg-charcoal-mist/50 text-spruce-800"
                        )}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <Bookmark className="size-3 text-spruce-500 shrink-0" />
                          <span className="truncate">{view.name}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isSelected && <Check className="size-3.5 text-spruce-900" />}
                          <button
                            type="button"
                            onClick={(e) => handleDeleteView(e, view.id)}
                            title="Delete custom view"
                            className="size-5 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-charcoal-200 text-spruce-400 hover:text-[#a83232] transition-all"
                          >
                            <Trash2 className="size-3" />
                          </button>
                        </div>
                      </DropdownMenuItem>
                    );
                  })}
                </>
              )}

              <DropdownMenuSeparator className="my-1 bg-charcoal-100" />
              <DropdownMenuItem
                onClick={() => setIsSaveModalOpen(true)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-[2px] text-spruce-800 hover:bg-spruce-900/5 hover:text-spruce-950 cursor-pointer font-medium text-xs"
              >
                <Plus className="size-3.5 text-spruce-600" />
                <span>Save current filters as new view…</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Right Side Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Structured Filter Popover */}
          <FilterPopover
            columns={config.columns}
            currentFilters={currentFilters}
            onApplyFilters={onChangeFilters}
          />

          {/* Column Settings Popover */}
          <ColumnSettingsPopover
            allColumns={config.columns}
            visibleColumns={visibleColumns}
            defaultColumns={config.defaultColumns}
            onChangeColumns={onChangeColumns}
          />

          {/* Refresh Button */}
          {onRefresh && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRefresh}
              disabled={isRefreshing}
              title="Refresh records"
              className="h-8 px-2 text-xs rounded-[3px] border-charcoal-100 hover:border-spruce-700/30 bg-pure-white text-spruce-mist hover:text-spruce-900 transition-colors cursor-pointer"
            >
              <RefreshCw
                className={cn("size-3.5 text-spruce-600", isRefreshing && "animate-spin")}
              />
            </Button>
          )}

          {/* Save View Action */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsSaveModalOpen(true)}
            title="Save as view"
            className="h-8 px-2.5 text-xs rounded-[3px] border-charcoal-100 hover:border-spruce-700/30 bg-pure-white text-spruce-mist hover:text-spruce-900 gap-1 transition-colors cursor-pointer"
          >
            <Bookmark className="size-3 text-spruce-600" />
            <span className="hidden sm:inline">Save View</span>
          </Button>
        </div>
      </div>

      {/* Active Filter Pills Bar */}
      {activeRules.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 px-1 py-0.5 text-xs">
          <span className="text-[11px] text-spruce-mist font-medium select-none flex items-center gap-1 mr-0.5">
            <SlidersHorizontal className="size-3 text-spruce-400" />
            Filtered by:
          </span>

          {activeRules.map((rule) => {
            const col = config.columns.find((c) => c.id === rule.field);
            const fieldLabel = col?.label || rule.field;
            let displayVal = rule.value;
            if (col?.options) {
              const opt = col.options.find((o) => o.value === rule.value);
              if (opt) displayVal = opt.label;
            }

            return (
              <span
                key={rule.id}
                className="inline-flex items-center gap-1.5 pl-2 pr-1.5 py-0.5 rounded-[3px] bg-charcoal-mist border border-charcoal-100 text-spruce-900 text-[11px] font-medium shadow-2xs"
              >
                <span className="text-spruce-500 font-normal">{fieldLabel}:</span>
                <span>{displayVal || rule.operator}</span>
                <button
                  type="button"
                  onClick={() => removeFilterRule(rule.id)}
                  className="size-3.5 flex items-center justify-center rounded-[2px] text-spruce-400 hover:text-spruce-900 hover:bg-charcoal-200 transition-colors cursor-pointer"
                >
                  <X className="size-2.5" />
                </button>
              </span>
            );
          })}

          <button
            type="button"
            onClick={clearAllFilters}
            className="text-[11px] text-spruce-500 hover:text-spruce-900 underline underline-offset-2 ml-1 cursor-pointer transition-colors"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Save View Modal */}
      <SaveViewModal
        open={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        objectType={objectType}
        currentFilters={currentFilters}
        currentColumns={visibleColumns}
        activeView={activeView}
        onSuccess={(saved) => {
          queryClient.invalidateQueries({ queryKey: ["saved-views"] });
          handleSelectView(saved);
        }}
      />
    </div>
  );
}
