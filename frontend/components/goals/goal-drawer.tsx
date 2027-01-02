'use client';

import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SearchablePipelineSelect } from '@/components/common/searchable-pipeline-select';
import { SearchableUsereSelect } from '@/components/common/searchable-user-select';
import {
  GOAL_CADENCE_LABELS,
  GOAL_OBJECT_LABELS,
  GOAL_STATUS_LABELS,
  GoalCadence,
  GoalItem,
  GoalObject,
  GoalStatus,
  isCurrencyGoal,
} from '@/services/dashboard/igoals-service';
import {
  useCreateGoalMutation,
  useUpdateGoalMutation,
} from '@/hooks/http-api/dashboard/useGoalsApi';
import { useCurrencySettingsQuery } from '@/hooks/http-api/currency/useCurrencySettingsApi';

interface GoalDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingGoal?: GoalItem | null;
  defaultPipelineId?: number;
  defaultOwnerId?: number;
}

const GOAL_OBJECTS: GoalObject[] = [
  'DEAL',
  'DEAL_COUNT',
  'LEAD',
  'CONTACT',
  'COMPANY',
  'CALL_LOG',
];

const GOAL_CADENCES: GoalCadence[] = [
  'WEEKLY',
  'MONTHLY',
  'QUARTERLY',
  'YEARLY',
];

const GOAL_STATUSES: GoalStatus[] = ['ACTIVE', 'PAUSED', 'ARCHIVED'];

export const GoalDrawer: React.FC<GoalDrawerProps> = ({
  open,
  onOpenChange,
  editingGoal,
  defaultPipelineId,
  defaultOwnerId,
}) => {
  const { data: currencySettings } = useCurrencySettingsQuery();
  const reportingCurrency = currencySettings?.reportingCurrency || 'USD';

  const [name, setName] = useState('');
  const [goalObject, setGoalObject] = useState<GoalObject>('DEAL');
  const [targetAmount, setTargetAmount] = useState('');
  const [cadence, setCadence] = useState<GoalCadence>('MONTHLY');
  const [status, setStatus] = useState<GoalStatus>('ACTIVE');
  const [pipelineId, setPipelineId] = useState<number | null>(null);
  const [ownerId, setOwnerId] = useState<number | null>(null);

  const createMutation = useCreateGoalMutation();
  const updateMutation = useUpdateGoalMutation();
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (!open) return;
    if (editingGoal) {
      setName(editingGoal.name);
      setGoalObject(editingGoal.goalObject);
      setTargetAmount(String(editingGoal.targetAmount));
      setCadence(editingGoal.cadence);
      setStatus(editingGoal.status);
      setPipelineId(editingGoal.pipelineId ?? null);
      setOwnerId(editingGoal.ownerId ?? null);
    } else {
      setName('');
      setGoalObject('DEAL');
      setTargetAmount('');
      setCadence('MONTHLY');
      setStatus('ACTIVE');
      setPipelineId(defaultPipelineId ?? null);
      setOwnerId(defaultOwnerId ?? null);
    }
  }, [open, editingGoal, defaultPipelineId, defaultOwnerId]);

  const supportsPipelineScope =
    goalObject === 'DEAL' || goalObject === 'DEAL_COUNT';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedAmount = Number(targetAmount);

    if (!trimmedName) {
      toast.error('Please enter a goal name');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      toast.error('Please enter a valid positive goal amount');
      return;
    }

    const payload = {
      name: trimmedName,
      goalObject,
      targetAmount: parsedAmount,
      cadence,
      status,
      currency: isCurrencyGoal(goalObject) ? reportingCurrency : undefined,
      ownerId: ownerId || null,
      pipelineId: supportsPipelineScope ? pipelineId || null : null,
    };

    try {
      if (editingGoal) {
        await updateMutation.mutateAsync({ id: editingGoal.id, payload });
        toast.success('Goal updated successfully');
      } else {
        await createMutation.mutateAsync(payload);
        toast.success('Goal created successfully');
      }
      onOpenChange(false);
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to save goal';
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-[440px] p-0 flex flex-col gap-0 border-l border-charcoal-100 bg-pure-white"
      >
        <SheetHeader className="px-6 py-4 bg-spruce-900 text-pure-white border-b border-spruce-800">
          <SheetTitle className="text-base font-semibold text-pure-white">
            {editingGoal ? 'Edit Goal' : 'Create Goal'}
          </SheetTitle>
          <SheetDescription className="text-xs text-spruce-200">
            Track live team or individual targets across your current cadence window.
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-5"
        >
          <div className="space-y-1.5">
            <label htmlFor="goal-name" className="block text-xs font-semibold text-spruce-900">
              Goal Name <span className="text-rose-600">*</span>
            </label>
            <Input
              id="goal-name"
              placeholder="e.g. Monthly Closed Revenue"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={180}
              className="h-9 text-xs bg-pure-white border-charcoal-200 rounded-[4px]"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-spruce-900">
              Goal Object <span className="text-rose-600">*</span>
            </label>
            <Select
              value={goalObject}
              onValueChange={(v) => setGoalObject(v as GoalObject)}
            >
              <SelectTrigger className="h-9 text-xs bg-pure-white border-charcoal-200 rounded-[4px]">
                <SelectValue placeholder="Select goal object" />
              </SelectTrigger>
              <SelectContent>
                {GOAL_OBJECTS.map((obj) => (
                  <SelectItem key={obj} value={obj} className="text-xs">
                    {GOAL_OBJECT_LABELS[obj]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="goal-amount" className="block text-xs font-semibold text-spruce-900">
              Goal Amount{' '}
              {isCurrencyGoal(goalObject) ? `(${reportingCurrency})` : '(Count)'}{' '}
              <span className="text-rose-600">*</span>
            </label>
            <Input
              id="goal-amount"
              type="number"
              min="0.01"
              step={isCurrencyGoal(goalObject) ? '0.01' : '1'}
              placeholder={
                isCurrencyGoal(goalObject)
                  ? 'Enter target revenue'
                  : 'Enter target count'
              }
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              className="h-9 text-xs bg-pure-white border-charcoal-200 rounded-[4px]"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-spruce-900">
              Cadence <span className="text-rose-600">*</span>
            </label>
            <Select
              value={cadence}
              onValueChange={(v) => setCadence(v as GoalCadence)}
            >
              <SelectTrigger className="h-9 text-xs bg-pure-white border-charcoal-200 rounded-[4px]">
                <SelectValue placeholder="Select cadence" />
              </SelectTrigger>
              <SelectContent>
                {GOAL_CADENCES.map((c) => (
                  <SelectItem key={c} value={c} className="text-xs">
                    {GOAL_CADENCE_LABELS[c]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {editingGoal && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-spruce-900">
                Status
              </label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as GoalStatus)}
              >
                <SelectTrigger className="h-9 text-xs bg-pure-white border-charcoal-200 rounded-[4px]">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  {GOAL_STATUSES.map((s) => (
                    <SelectItem key={s} value={s} className="text-xs">
                      {GOAL_STATUS_LABELS[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="pt-2 border-t border-charcoal-100 space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-spruce-500">
              Optional Scope Filters
            </p>

            {supportsPipelineScope && (
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-spruce-700">
                  Pipeline (leave blank for all pipelines)
                </label>
                <SearchablePipelineSelect
                  enabled={open}
                  mode="single"
                  placeholder="All pipelines"
                  selected={
                    pipelineId
                      ? [{ value: pipelineId, label: editingGoal?.pipelineName || `Pipeline #${pipelineId}` }]
                      : []
                  }
                  onSelectionChange={(selected) => {
                    const raw = selected?.[0]?.value;
                    setPipelineId(raw ? Number(raw) : null);
                  }}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-spruce-700">
                Owner (leave blank for whole organization)
              </label>
              <SearchableUsereSelect
                enabled={open}
                mode="single"
                placeholder="Whole organization"
                selected={
                  ownerId
                    ? [{ value: ownerId, label: editingGoal?.ownerName || `User #${ownerId}` }]
                    : []
                }
                onSelectionChange={(selected) => {
                  const raw = selected?.[0]?.value;
                  setOwnerId(raw ? Number(raw) : null);
                }}
              />
            </div>
          </div>

          <div className="pt-4">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-10 bg-spruce-900 hover:bg-spruce-800 text-pure-white text-xs font-semibold rounded-[4px] cursor-pointer"
            >
              {isSubmitting ? 'Saving...' : editingGoal ? 'Update Goal' : 'Save Goal'}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
};
