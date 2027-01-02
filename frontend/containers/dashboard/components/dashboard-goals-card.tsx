'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Pencil, Plus, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GoalDrawer } from '@/components/goals/goal-drawer';
import {
  GOAL_CADENCE_LABELS,
  GOAL_OBJECT_LABELS,
  GoalItem,
  GoalPaceStatus,
  isCurrencyGoal,
} from '@/services/dashboard/igoals-service';
import { useGoalsSummaryApi } from '@/hooks/http-api/dashboard/useGoalsApi';
import { useCurrencySettingsQuery } from '@/hooks/http-api/currency/useCurrencySettingsApi';
import { DashboardAnalyticsQuery } from '@/services/dashboard/idashboard-service';

interface DashboardGoalsCardProps {
  filters: DashboardAnalyticsQuery;
}

const formatValue = (value: number, goalObject: GoalItem['goalObject'], currency: string) => {
  if (isCurrencyGoal(goalObject)) {
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
      }).format(value);
    } catch {
      return `${currency} ${value.toLocaleString()}`;
    }
  }
  return value.toLocaleString();
};

const paceMeta: Record<
  GoalPaceStatus,
  { label: string; badge: string; bar: string }
> = {
  ACHIEVED: {
    label: 'Achieved',
    badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    bar: 'bg-emerald-600',
  },
  ON_TRACK: {
    label: 'On Track',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    bar: 'bg-emerald-500',
  },
  AT_RISK: {
    label: 'At Risk',
    badge: 'bg-amber-50 text-amber-800 border-amber-200',
    bar: 'bg-amber-500',
  },
  BEHIND: {
    label: 'Behind',
    badge: 'bg-rose-50 text-rose-700 border-rose-200',
    bar: 'bg-rose-500',
  },
};

export const DashboardGoalsCard: React.FC<DashboardGoalsCardProps> = ({
  filters,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<GoalItem | null>(null);

  const { data: currencySettings } = useCurrencySettingsQuery();
  const reportingCurrency = currencySettings?.reportingCurrency || 'USD';

  const { data, isLoading, isError } = useGoalsSummaryApi({
    ownerId: filters.ownerId,
    pipelineId: filters.pipelineId,
  });

  const goals = data?.goals || [];
  const stats = data?.stats;

  const openCreate = () => {
    setEditingGoal(null);
    setDrawerOpen(true);
  };

  const openEdit = (goal: GoalItem) => {
    setEditingGoal(goal);
    setDrawerOpen(true);
  };

  return (
    <div className="mb-6 bg-pure-white rounded-[4px] border border-charcoal-100 shadow-2xs p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-charcoal-100">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-[4px] bg-spruce-900/5 border border-charcoal-100 flex items-center justify-center text-spruce-800">
            <Target className="size-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-spruce-900">
                Active Goals &amp; Quota Pacing
              </h2>
              {stats && stats.total > 0 && (
                <span className="text-[10.5px] font-semibold px-1.5 py-0.5 rounded-[3px] bg-spruce-900/5 text-spruce-700 border border-charcoal-100">
                  {stats.achieved + stats.onTrack}/{stats.total} on pace
                </span>
              )}
            </div>
            <p className="text-[11px] text-spruce-500">
              Live progress against your active cadence targets
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/settings/goals"
            className="inline-flex items-center gap-1 text-xs font-medium text-spruce-600 hover:text-spruce-900 px-2.5 py-1.5 rounded-[4px] hover:bg-[#faf8f2] transition-colors"
          >
            Manage All
            <ArrowUpRight className="size-3.5" />
          </Link>
          <Button
            size="sm"
            onClick={openCreate}
            className="h-8 px-3 bg-spruce-900 hover:bg-spruce-800 text-pure-white text-xs font-semibold rounded-[4px] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="size-3.5" />
            Set Goal
          </Button>
        </div>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 pt-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-24 rounded-[4px] bg-[#faf8f2] border border-charcoal-100 animate-pulse"
            />
          ))}
        </div>
      )}

      {isError && !isLoading && (
        <p className="pt-4 text-xs text-rose-600">
          Unable to load goals right now.
        </p>
      )}

      {!isLoading && !isError && goals.length === 0 && (
        <div className="pt-5 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-spruce-600">
            No active goals configured yet. Set a target for deal revenue, leads, contacts, or calls to track live pacing here.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={openCreate}
            className="h-8 px-3 text-xs border-charcoal-200 text-spruce-800 hover:bg-[#faf8f2] self-start sm:self-auto cursor-pointer"
          >
            <Plus className="size-3.5 mr-1" />
            Create First Goal
          </Button>
        </div>
      )}

      {!isLoading && !isError && goals.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3.5 pt-4">
          {goals.map((goal) => {
            const currency = goal.currency || reportingCurrency;
            const pace = paceMeta[goal.paceStatus];
            const barWidth = Math.min(100, Math.max(0, goal.progressPct));

            return (
              <div
                key={goal.id}
                className="group p-3.5 rounded-[4px] border border-charcoal-100 bg-[#faf8f2]/40 hover:bg-pure-white hover:border-spruce-700/30 transition-all space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-spruce-500">
                      {GOAL_CADENCE_LABELS[goal.cadence]} • {GOAL_OBJECT_LABELS[goal.goalObject]}
                    </div>
                    <h3 className="text-xs font-semibold text-spruce-900 truncate mt-0.5">
                      {goal.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEdit(goal)}
                    className="p-1 rounded text-spruce-400 hover:text-spruce-900 hover:bg-charcoal-100/60 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    title="Edit goal"
                  >
                    <Pencil className="size-3" />
                  </button>
                </div>

                <div className="flex items-baseline justify-between gap-2">
                  <div className="text-sm font-bold text-spruce-900">
                    {formatValue(goal.currentAmount, goal.goalObject, currency)}
                    <span className="text-[11px] font-normal text-spruce-500">
                      {' '}
                      / {formatValue(goal.targetAmount, goal.goalObject, currency)}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center px-1.5 py-0.5 rounded-[3px] border text-[10px] font-semibold shrink-0 ${pace.badge}`}
                  >
                    {pace.label}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="relative w-full h-1.5 bg-charcoal-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${pace.bar}`}
                      style={{ width: `${barWidth}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10.5px] text-spruce-500">
                    <span className="font-semibold text-spruce-700">
                      {goal.progressPct}% achieved
                    </span>
                    <span>{goal.elapsedPct}% of period elapsed</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <GoalDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        editingGoal={editingGoal}
        defaultOwnerId={filters.ownerId}
        defaultPipelineId={filters.pipelineId}
      />
    </div>
  );
};
