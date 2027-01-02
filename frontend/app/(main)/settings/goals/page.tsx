'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Pause,
  Pencil,
  Play,
  Plus,
  Search,
  Target,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { GoalDrawer } from '@/components/goals/goal-drawer';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import {
  GOAL_CADENCE_LABELS,
  GOAL_OBJECT_LABELS,
  GOAL_STATUS_LABELS,
  GoalItem,
  GoalPaceStatus,
  GoalStatus,
  isCurrencyGoal,
} from '@/services/dashboard/igoals-service';
import {
  useDeleteGoalMutation,
  useGoalsListApi,
  useUpdateGoalMutation,
} from '@/hooks/http-api/dashboard/useGoalsApi';
import { useCurrencySettingsQuery } from '@/hooks/http-api/currency/useCurrencySettingsApi';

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

const statusBadgeClass: Record<GoalStatus, string> = {
  ACTIVE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  PAUSED: 'bg-amber-50 text-amber-800 border-amber-200',
  ARCHIVED: 'bg-charcoal-50 text-spruce-600 border-charcoal-200',
};

const paceBarClass: Record<GoalPaceStatus, string> = {
  ACHIEVED: 'bg-emerald-600',
  ON_TRACK: 'bg-emerald-500',
  AT_RISK: 'bg-amber-500',
  BEHIND: 'bg-rose-500',
};

export default function GoalsSettingsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<GoalItem | null>(null);
  const [pendingDeleteGoal, setPendingDeleteGoal] = useState<GoalItem | null>(null);

  const { data: currencySettings } = useCurrencySettingsQuery();
  const reportingCurrency = currencySettings?.reportingCurrency || 'USD';

  const { data, isLoading, isError } = useGoalsListApi({
    page,
    limit: 10,
    status: statusFilter !== 'ALL' ? (statusFilter as GoalStatus) : undefined,
    search: search.trim() || undefined,
  });

  const updateMutation = useUpdateGoalMutation();
  const deleteMutation = useDeleteGoalMutation();

  const items = data?.items || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 10, totalPages: 0 };

  const handleCreate = () => {
    setEditingGoal(null);
    setDrawerOpen(true);
  };

  const handleEdit = (goal: GoalItem) => {
    setEditingGoal(goal);
    setDrawerOpen(true);
  };

  const handleTogglePause = async (goal: GoalItem) => {
    const nextStatus: GoalStatus = goal.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    try {
      await updateMutation.mutateAsync({
        id: goal.id,
        payload: { status: nextStatus },
      });
      toast.success(
        nextStatus === 'PAUSED' ? 'Goal paused' : 'Goal resumed',
      );
    } catch {
      toast.error('Failed to update goal status');
    }
  };

  const handleDelete = (goal: GoalItem) => {
    setPendingDeleteGoal(goal);
  };

  const confirmDeleteGoal = async () => {
    if (!pendingDeleteGoal) return;
    try {
      await deleteMutation.mutateAsync(pendingDeleteGoal.id);
      toast.success('Goal deleted');
    } catch {
      toast.error('Failed to delete goal');
    } finally {
      setPendingDeleteGoal(null);
    }
  };

  return (
    <div className="w-full max-w-[1680px] mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="pb-4 border-b border-charcoal-100 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <Link
            href="/settings"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-spruce-600 hover:text-spruce-900"
          >
            <ArrowLeft className="size-3.5" />
            Back to Settings
          </Link>
          <div className="flex items-center gap-2.5">
            <div className="size-9 rounded-[4px] bg-spruce-900 text-pure-white flex items-center justify-center">
              <Target className="size-4" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-spruce-900">
                Goals &amp; Revenue Targets
              </h1>
              <p className="text-xs text-spruce-600">
                Define org-wide, pipeline, or rep-level targets and track live progress on your Dashboard.
              </p>
            </div>
          </div>
        </div>

        <Button
          onClick={handleCreate}
          className="h-9 px-4 bg-spruce-900 hover:bg-spruce-800 text-pure-white text-xs font-semibold rounded-[4px] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="size-3.5" />
          Create Goal
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-spruce-500 pointer-events-none" />
          <Input
            type="search"
            placeholder="Search goals by name..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-9 pl-9 text-xs bg-pure-white border-charcoal-200 rounded-[4px]"
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
        >
          <SelectTrigger className="h-9 w-full sm:w-44 text-xs bg-pure-white border-charcoal-200 rounded-[4px]">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL" className="text-xs">All Statuses</SelectItem>
            <SelectItem value="ACTIVE" className="text-xs">Active</SelectItem>
            <SelectItem value="PAUSED" className="text-xs">Paused</SelectItem>
            <SelectItem value="ARCHIVED" className="text-xs">Archived</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="bg-pure-white rounded-[4px] border border-charcoal-100 shadow-2xs overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[780px]">
          <thead>
            <tr className="border-b border-charcoal-100 bg-[#faf8f2] text-[11px] font-semibold uppercase tracking-wider text-spruce-700">
              <th className="py-3 px-4">Goal Name</th>
              <th className="py-3 px-4">Goal Object</th>
              <th className="py-3 px-4">Amount</th>
              <th className="py-3 px-4">Live Progress</th>
              <th className="py-3 px-4">Cadence</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Created At</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal-100/70 text-xs">
            {isLoading && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-spruce-500">
                  Loading goals...
                </td>
              </tr>
            )}

            {isError && !isLoading && (
              <tr>
                <td colSpan={8} className="py-12 text-center text-rose-600">
                  Failed to load goals. Please try again.
                </td>
              </tr>
            )}

            {!isLoading && !isError && items.length === 0 && (
              <tr>
                <td colSpan={8} className="py-14 text-center text-spruce-500">
                  No results. Click <span className="font-semibold text-spruce-800">Create Goal</span> to add your first target.
                </td>
              </tr>
            )}

            {!isLoading &&
              !isError &&
              items.map((goal) => {
                const currency = goal.currency || reportingCurrency;
                const barWidth = Math.min(100, Math.max(0, goal.progressPct));
                return (
                  <tr key={goal.id} className="hover:bg-[#faf8f2]/60 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-spruce-900">{goal.name}</div>
                      {(goal.ownerName || goal.pipelineName) && (
                        <div className="text-[11px] text-spruce-500 mt-0.5">
                          {[goal.pipelineName, goal.ownerName].filter(Boolean).join(' • ')}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-spruce-700">
                      {GOAL_OBJECT_LABELS[goal.goalObject]}
                    </td>
                    <td className="py-3 px-4 font-semibold text-spruce-900">
                      {formatValue(goal.targetAmount, goal.goalObject, currency)}
                    </td>
                    <td className="py-3 px-4 min-w-[180px]">
                      <div className="flex items-center justify-between text-[11px] mb-1">
                        <span className="font-medium text-spruce-800">
                          {formatValue(goal.currentAmount, goal.goalObject, currency)}
                        </span>
                        <span className="font-semibold text-spruce-600">
                          {goal.progressPct}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-charcoal-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${paceBarClass[goal.paceStatus]}`}
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-3 px-4 text-spruce-700">
                      {GOAL_CADENCE_LABELS[goal.cadence]}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-[3px] border text-[11px] font-semibold ${statusBadgeClass[goal.status]}`}
                      >
                        {GOAL_STATUS_LABELS[goal.status]}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-spruce-600 whitespace-nowrap">
                      {new Date(goal.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 text-spruce-600 hover:text-spruce-900"
                          title={goal.status === 'ACTIVE' ? 'Pause goal' : 'Resume goal'}
                          onClick={() => handleTogglePause(goal)}
                        >
                          {goal.status === 'ACTIVE' ? (
                            <Pause className="size-3.5" />
                          ) : (
                            <Play className="size-3.5" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 text-spruce-600 hover:text-spruce-900"
                          title="Edit goal"
                          onClick={() => handleEdit(goal)}
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-7 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                          title="Delete goal"
                          onClick={() => handleDelete(goal)}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-spruce-600">
        <div>
          Page {meta.totalPages === 0 ? 1 : meta.page} of {meta.totalPages} ({meta.total} total items)
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={meta.page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="h-8 px-3 text-xs rounded-[4px] border-charcoal-200"
          >
            <ChevronLeft className="size-3.5 mr-1" />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={meta.totalPages === 0 || meta.page >= meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="h-8 px-3 text-xs rounded-[4px] border-charcoal-200"
          >
            Next
            <ChevronRight className="size-3.5 ml-1" />
          </Button>
        </div>
      </div>

      <GoalDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        editingGoal={editingGoal}
      />

      <ConfirmDialog
        open={!!pendingDeleteGoal}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteGoal(null);
        }}
        title="Delete goal?"
        description={`"${pendingDeleteGoal?.name ?? ''}" will be permanently deleted. This action cannot be undone.`}
        confirmLabel="Delete"
        variant="destructive"
        isPending={deleteMutation.isPending}
        onConfirm={confirmDeleteGoal}
      />
    </div>
  );
}
