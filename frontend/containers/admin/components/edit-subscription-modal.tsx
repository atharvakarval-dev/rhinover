"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  updateOrganizationSubscriptionService,
  UpdateSubscriptionPayload,
} from "@/services/admin/admin-service";
import { toast } from "sonner";
import { Calendar, Shield, CreditCard, Sparkles, AlertCircle } from "lucide-react";

interface EditSubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  organizationId: number | null;
  organizationName: string;
  currentSubscription?: {
    plan: "FREE" | "PRO" | "GROWTH" | "CUSTOM";
    status: "ACTIVE" | "EXPIRED" | "TRIAL" | "CANCELLED";
    billingCycle: "MONTHLY" | "YEARLY";
    amountRupees: string;
    endDate: string | null;
    maxUsers: number;
    maxPipelines: number;
  };
  onSuccess: () => void;
}

export const EditSubscriptionModal: React.FC<EditSubscriptionModalProps> = ({
  isOpen,
  onClose,
  organizationId,
  organizationName,
  currentSubscription,
  onSuccess,
}) => {
  const [plan, setPlan] = useState<"FREE" | "PRO" | "GROWTH" | "CUSTOM">(
    currentSubscription?.plan || "PRO",
  );
  const [status, setStatus] = useState<"ACTIVE" | "EXPIRED" | "TRIAL" | "CANCELLED">(
    currentSubscription?.status || "ACTIVE",
  );
  const [billingCycle, setBillingCycle] = useState<"MONTHLY" | "YEARLY">(
    currentSubscription?.billingCycle || "MONTHLY",
  );
  const [amountRupees, setAmountRupees] = useState(
    currentSubscription?.amountRupees || "999.00",
  );
  const [endDate, setEndDate] = useState<string>(
    currentSubscription?.endDate
      ? new Date(currentSubscription.endDate).toISOString().split("T")[0]
      : "",
  );
  const [maxUsers, setMaxUsers] = useState<number>(currentSubscription?.maxUsers || 5);
  const [maxPipelines, setMaxPipelines] = useState<number>(
    currentSubscription?.maxPipelines || 5,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Quick preset helper
  const handlePresetDays = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    setEndDate(d.toISOString().split("T")[0]);
  };

  const handlePlanChange = (newPlan: "FREE" | "PRO" | "GROWTH" | "CUSTOM") => {
    setPlan(newPlan);
    if (newPlan === "FREE") {
      setAmountRupees("0.00");
      setMaxUsers(1);
      setMaxPipelines(1);
    } else if (newPlan === "PRO") {
      setAmountRupees(billingCycle === "YEARLY" ? "9990.00" : "999.00");
      setMaxUsers(5);
      setMaxPipelines(5);
      if (!endDate) handlePresetDays(billingCycle === "YEARLY" ? 365 : 30);
    } else if (newPlan === "GROWTH") {
      setAmountRupees(billingCycle === "YEARLY" ? "24990.00" : "2499.00");
      setMaxUsers(20);
      setMaxPipelines(20);
      if (!endDate) handlePresetDays(billingCycle === "YEARLY" ? 365 : 30);
    } else if (newPlan === "CUSTOM") {
      setAmountRupees("49999.00");
      setMaxUsers(100);
      setMaxPipelines(50);
      if (!endDate) handlePresetDays(365);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!organizationId) return;

    try {
      setIsSubmitting(true);
      const payload: UpdateSubscriptionPayload = {
        plan,
        status,
        billingCycle,
        amountRupees,
        endDate: endDate ? new Date(endDate).toISOString() : undefined,
        maxUsers: Number(maxUsers) || 1,
        maxPipelines: Number(maxPipelines) || 1,
      };

      await updateOrganizationSubscriptionService(organizationId, payload);
      toast.success(
        `Subscription for "${organizationName}" has been updated to ${plan} (${status}).`,
      );
      onSuccess();
      onClose();
    } catch {
      toast.error("Failed to update subscription. Please check input values.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[540px] bg-pure-white border border-charcoal-200 shadow-2xl rounded-2xl p-6">
        <DialogHeader className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Shield className="size-4" />
            </span>
            <div>
              <DialogTitle className="text-lg font-bold text-spruce-950">
                Manage Workspace Subscription
              </DialogTitle>
              <DialogDescription className="text-xs text-spruce-600">
                Override tier, validity, and seat allocations for{" "}
                <span className="font-semibold text-spruce-900">{organizationName}</span>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Plan Selector Buttons */}
          <div>
            <label className="block text-xs font-semibold text-spruce-700 mb-1.5 uppercase tracking-wide">
              Subscription Plan
            </label>
            <div className="grid grid-cols-4 gap-2">
              {(["FREE", "PRO", "GROWTH", "CUSTOM"] as const).map((p) => {
                const isSelected = plan === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handlePlanChange(p)}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-all text-center ${
                      isSelected
                        ? "bg-spruce-950 text-pure-white border-spruce-950 shadow-xs"
                        : "bg-charcoal-50 text-spruce-700 border-charcoal-200 hover:border-spruce-400"
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Status */}
            <div>
              <label className="block text-xs font-semibold text-spruce-700 mb-1 uppercase tracking-wide">
                Account Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full text-xs rounded-lg border border-charcoal-200 bg-pure-white px-3 py-2 text-spruce-900 focus:outline-none focus:border-spruce-700"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="TRIAL">TRIAL</option>
                <option value="EXPIRED">EXPIRED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>

            {/* Billing Cycle */}
            <div>
              <label className="block text-xs font-semibold text-spruce-700 mb-1 uppercase tracking-wide">
                Billing Cycle
              </label>
              <select
                value={billingCycle}
                onChange={(e) => {
                  const bc = e.target.value as "MONTHLY" | "YEARLY";
                  setBillingCycle(bc);
                  if (plan === "PRO") {
                    setAmountRupees(bc === "YEARLY" ? "9990.00" : "999.00");
                  } else if (plan === "GROWTH") {
                    setAmountRupees(bc === "YEARLY" ? "24990.00" : "2499.00");
                  }
                }}
                className="w-full text-xs rounded-lg border border-charcoal-200 bg-pure-white px-3 py-2 text-spruce-900 focus:outline-none focus:border-spruce-700"
              >
                <option value="MONTHLY">MONTHLY</option>
                <option value="YEARLY">YEARLY</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Amount */}
            <div>
              <label className="block text-xs font-semibold text-spruce-700 mb-1 uppercase tracking-wide">
                Recorded Price (₹)
              </label>
              <input
                type="text"
                value={amountRupees}
                onChange={(e) => setAmountRupees(e.target.value)}
                placeholder="999.00"
                className="w-full text-xs rounded-lg border border-charcoal-200 bg-pure-white px-3 py-2 text-spruce-900 focus:outline-none focus:border-spruce-700"
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-xs font-semibold text-spruce-700 mb-1 uppercase tracking-wide">
                Expires On
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full text-xs rounded-lg border border-charcoal-200 bg-pure-white px-3 py-2 text-spruce-900 focus:outline-none focus:border-spruce-700"
              />
            </div>
          </div>

          {/* Quick Date Presets */}
          <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
            <span className="text-[11px] text-spruce-500 font-medium">Quick Grant:</span>
            <button
              type="button"
              onClick={() => handlePresetDays(30)}
              className="px-2 py-0.5 text-[11px] rounded bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
            >
              +30 Days
            </button>
            <button
              type="button"
              onClick={() => handlePresetDays(90)}
              className="px-2 py-0.5 text-[11px] rounded bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
            >
              +90 Days
            </button>
            <button
              type="button"
              onClick={() => handlePresetDays(365)}
              className="px-2 py-0.5 text-[11px] rounded bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100"
            >
              +1 Year
            </button>
            <button
              type="button"
              onClick={() => setEndDate("")}
              className="px-2 py-0.5 text-[11px] rounded bg-charcoal-100 text-spruce-600 hover:bg-charcoal-200"
            >
              No Expiry
            </button>
          </div>

          {/* Allocation Limits */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-spruce-700 mb-1 uppercase tracking-wide">
                Max Users / Seats
              </label>
              <input
                type="number"
                min={1}
                value={maxUsers}
                onChange={(e) => setMaxUsers(parseInt(e.target.value, 10) || 1)}
                className="w-full text-xs rounded-lg border border-charcoal-200 bg-pure-white px-3 py-2 text-spruce-900 focus:outline-none focus:border-spruce-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-spruce-700 mb-1 uppercase tracking-wide">
                Max Pipelines
              </label>
              <input
                type="number"
                min={1}
                value={maxPipelines}
                onChange={(e) => setMaxPipelines(parseInt(e.target.value, 10) || 1)}
                className="w-full text-xs rounded-lg border border-charcoal-200 bg-pure-white px-3 py-2 text-spruce-900 focus:outline-none focus:border-spruce-700"
              />
            </div>
          </div>

          <DialogFooter className="pt-3 border-t border-charcoal-100 gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="verdant"
              size="sm"
              loading={isSubmitting}
              loadingText="Saving..."
            >
              Apply Subscription Changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
