"use client";

import React from "react";
import {
  Users,
  Building2,
  CreditCard,
  TrendingUp,
  ShieldCheck,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Zap,
} from "lucide-react";
import { AdminOverviewResponse } from "@/services/admin/admin-service";

interface OverviewCardsProps {
  data: AdminOverviewResponse | null;
  isLoading: boolean;
}

export const OverviewCards: React.FC<OverviewCardsProps> = ({ data, isLoading }) => {
  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-36 rounded-xl bg-charcoal-100/70 border border-charcoal-200/80 p-5"
          />
        ))}
      </div>
    );
  }

  const { users, organizations, subscriptions, financials } = data;
  const verifiedPercent = users.total > 0 ? Math.round((users.verified / users.total) * 100) : 0;
  const proCount = subscriptions.byPlan?.PRO || 0;
  const growthCount = subscriptions.byPlan?.GROWTH || 0;
  const freeCount = subscriptions.byPlan?.FREE || 0;
  const customCount = subscriptions.byPlan?.CUSTOM || 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Total Signups */}
      <div className="relative overflow-hidden rounded-xl bg-pure-white border border-charcoal-200/90 p-5 shadow-xs transition-all hover:border-spruce-600/40 hover:shadow-md group">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600 flex items-center gap-1.5">
            <Users className="size-3.5 text-spruce-500" />
            Total Signups
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
            <TrendingUp className="size-3" />
            +{users.signupsLast7Days} this week
          </span>
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-bold tracking-tight text-spruce-950">
            {users.total}
          </span>
          <span className="text-xs text-spruce-600 font-normal">registered users</span>
        </div>

        <div className="mt-4 pt-3 border-t border-charcoal-100 flex items-center justify-between text-xs text-spruce-700">
          <span className="flex items-center gap-1">
            <CheckCircle2 className="size-3.5 text-emerald-600" />
            {users.verified} verified ({verifiedPercent}%)
          </span>
          <span className="flex items-center gap-1 text-spruce-500">
            <span className="size-1.5 rounded-full bg-emerald-500 inline-block" />
            {users.active} active
          </span>
        </div>
      </div>

      {/* 2. Workspaces & Orgs */}
      <div className="relative overflow-hidden rounded-xl bg-pure-white border border-charcoal-200/90 p-5 shadow-xs transition-all hover:border-spruce-600/40 hover:shadow-md group">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600 flex items-center gap-1.5">
            <Building2 className="size-3.5 text-spruce-500" />
            Workspaces & Orgs
          </span>
          <span className="text-[11px] font-medium text-spruce-600 bg-spruce-50 px-2 py-0.5 rounded-full border border-spruce-200/60">
            Multi-Tenant
          </span>
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-bold tracking-tight text-spruce-950">
            {organizations.total}
          </span>
          <span className="text-xs text-spruce-600 font-normal">workspaces</span>
        </div>

        <div className="mt-4 pt-3 border-t border-charcoal-100 flex items-center justify-between text-xs text-spruce-700">
          <span className="flex items-center gap-1">
            <Zap className="size-3.5 text-amber-500" />
            {subscriptions.paidActive} paid tier
          </span>
          <span className="text-spruce-500">
            {freeCount} on free
          </span>
        </div>
      </div>

      {/* 3. Subscriptions Breakdown */}
      <div className="relative overflow-hidden rounded-xl bg-pure-white border border-charcoal-200/90 p-5 shadow-xs transition-all hover:border-spruce-600/40 hover:shadow-md group">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600 flex items-center gap-1.5">
            <CreditCard className="size-3.5 text-spruce-500" />
            Active Subscriptions
          </span>
          {subscriptions.expiringSoon > 0 ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 animate-pulse">
              <AlertTriangle className="size-3" />
              {subscriptions.expiringSoon} expiring
            </span>
          ) : (
            <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Healthy
            </span>
          )}
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-3xl font-bold tracking-tight text-spruce-950">
            {subscriptions.paidActive}
          </span>
          <span className="text-xs font-semibold text-emerald-700 bg-emerald-100/60 px-1.5 py-0.5 rounded">
            PRO / GROWTH
          </span>
        </div>

        {/* Plan distribution pills */}
        <div className="mt-4 pt-3 border-t border-charcoal-100 flex items-center justify-between text-[11px]">
          <span className="font-medium text-emerald-800">
            PRO: {proCount}
          </span>
          <span className="font-medium text-purple-800">
            GROWTH: {growthCount}
          </span>
          <span className="font-medium text-spruce-600">
            FREE: {freeCount}
          </span>
          {customCount > 0 && (
            <span className="font-medium text-amber-800">
              CUSTOM: {customCount}
            </span>
          )}
        </div>
      </div>

      {/* 4. Financials & Settlements */}
      <div className="relative overflow-hidden rounded-xl bg-pure-white border border-charcoal-200/90 p-5 shadow-xs transition-all hover:border-spruce-600/40 hover:shadow-md group">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600 flex items-center gap-1.5">
            <ShieldCheck className="size-3.5 text-spruce-500" />
            Platform Revenue
          </span>
          {financials.pendingOrders > 0 ? (
            <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              {financials.pendingOrders} pending
            </span>
          ) : (
            <span className="text-[11px] font-medium text-spruce-600 bg-spruce-50 px-2 py-0.5 rounded-full border border-spruce-200/60">
              YOUPI PG
            </span>
          )}
        </div>

        <div className="mt-3 flex items-baseline gap-1">
          <span className="text-3xl font-bold tracking-tight text-emerald-900">
            ₹{Number(financials.totalRevenueRupees).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </span>
        </div>

        <div className="mt-4 pt-3 border-t border-charcoal-100 flex items-center justify-between text-xs text-spruce-700">
          <span className="flex items-center gap-1">
            <CheckCircle2 className="size-3.5 text-emerald-600" />
            {financials.successfulOrders} successful orders
          </span>
          <span className="text-spruce-500 text-[11px]">
            {financials.totalOrders} total
          </span>
        </div>
      </div>
    </div>
  );
};
