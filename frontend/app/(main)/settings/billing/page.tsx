'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CreditCard,
  ShieldCheck,
  Zap,
  Users,
  Workflow,
  Clock,
  ArrowLeft,
  RefreshCw,
  Receipt,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  CurrentSubscriptionResponse,
  PaymentOrderRecord,
  getCurrentSubscriptionService,
  getRecentOrdersService,
} from '@/services/billing/billing-service';
import { PricingMatrix } from '@/components/billing/pricing-matrix';

export default function BillingSettingsPage() {
  const [subData, setSubData] = useState<CurrentSubscriptionResponse | null>(null);
  const [orders, setOrders] = useState<PaymentOrderRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [sub, orderHistory] = await Promise.all([
        getCurrentSubscriptionService(),
        getRecentOrdersService().catch(() => []),
      ]);
      setSubData(sub);
      setOrders(orderHistory || []);
    } catch {
      toast.error('Unable to fetch subscription details');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const sub = subData?.subscription;
  const plan = subData?.planConfig;
  const usage = subData?.usage;

  return (
    <div className="w-full max-w-5xl space-y-8 pb-16">
      {/* Header */}
      <div className="pb-3 border-b border-charcoal-100 flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold tracking-wider uppercase bg-emerald-500/10 text-emerald-800 border border-emerald-500/20 mb-2.5">
            <Zap className="size-3.5 text-emerald-600" />
            YOUPI PG • 0% UPI Sovereign Billing
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-spruce-900">
            Subscription & Workspace Plans
          </h1>
          <p className="text-sm text-spruce-600 mt-1.5 font-normal">
            Manage your workspace tier, usage limits, and zero-fee UPI renewals.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={loadData}
            disabled={isLoading}
            className="text-xs h-9 border-charcoal-100 text-spruce-700 hover:bg-[#f6f2e8]"
          >
            <RefreshCw className={`size-3.5 mr-1.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Link href="/settings">
            <Button
              variant="outline"
              className="text-xs h-9 border-charcoal-100 text-spruce-700 hover:bg-[#f6f2e8]"
            >
              <ArrowLeft className="size-3.5 mr-1.5" />
              Settings
            </Button>
          </Link>
        </div>
      </div>

      {/* Current Active Plan Overview Card */}
      {sub && (
        <div className="p-6 bg-white rounded-sm border border-charcoal-100 shadow-2xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-charcoal-100">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-bold text-spruce-900">
                  {plan?.name || sub?.plan || 'Free Starter'}
                </h2>
                <span
                  className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                    (sub?.status || 'ACTIVE') === 'ACTIVE'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}
                >
                  {sub?.status || 'ACTIVE'}
                </span>
                <span className="text-xs text-spruce-500 font-medium">
                  ({(sub?.billingCycle || 'MONTHLY').toLowerCase()} cycle)
                </span>
              </div>
              <p className="text-xs text-spruce-600 mt-1 max-w-lg">
                {plan?.tagline || 'Standard workspace subscription.'}
              </p>
            </div>

            <div className="text-right">
              <div className="text-2xl font-bold text-spruce-900">
                ₹{sub?.amountRupees || '0.00'}
                <span className="text-xs text-spruce-500 font-normal">
                  /{(sub?.billingCycle || 'MONTHLY') === 'YEARLY' ? 'year' : 'month'}
                </span>
              </div>
              {sub?.endDate && (
                <p className="text-[11px] text-spruce-500 mt-0.5">
                  Valid until: {new Date(sub.endDate).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>

          {/* Usage Meters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-spruce-700 flex items-center gap-1.5">
                  <Users className="size-3.5 text-spruce-500" />
                  Team Members Seat Allocation
                </span>
                <span className="font-semibold text-spruce-900">
                  {usage?.users.current || 1} / {sub.maxUsers} Users
                </span>
              </div>
              <div className="w-full bg-[#eeeae0] h-2 rounded-full overflow-hidden">
                <div
                  className="bg-[#123e34] h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      ((usage?.users.current || 1) / sub.maxUsers) * 100,
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-spruce-700 flex items-center gap-1.5">
                  <Workflow className="size-3.5 text-spruce-500" />
                  Sales Pipelines Allowed
                </span>
                <span className="font-semibold text-spruce-900">
                  {usage?.pipelines.current || 1} / {sub.maxPipelines >= 999 ? 'Unlimited' : sub.maxPipelines} Pipelines
                </span>
              </div>
              <div className="w-full bg-[#eeeae0] h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-600 h-full rounded-full transition-all"
                  style={{
                    width: `${
                      sub.maxPipelines >= 999
                        ? 20
                        : Math.min(
                            100,
                            ((usage?.pipelines.current || 1) / sub.maxPipelines) * 100,
                          )
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>

          {sub.lastPaymentUtr && (
            <div className="mt-4 pt-3 border-t border-charcoal-100 flex items-center justify-between text-[11px] text-spruce-500">
              <span>Last UPI UTR Reference: <code className="font-mono text-spruce-800">{sub.lastPaymentUtr}</code></span>
              <span className="text-emerald-700 font-medium">✓ Settled via YOUPI PG</span>
            </div>
          )}
        </div>
      )}

      {/* Option B: 3-Day Grace Period & Hard Lockout Status & Testing Deck */}
      <div className="p-5 bg-gradient-to-r from-[#faf7ef] to-[#f4eee1] rounded-sm border border-amber-300/80 shadow-2xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-4 text-amber-600" />
            <h3 className="text-sm font-bold text-spruce-900">
              Option B (3-Day Grace Period & Day 4 Hard Lockwall)
            </h3>
          </div>
          <div className="flex items-center gap-2">
            {subData?.isGracePeriod && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500 text-white animate-pulse">
                Grace Period Active: {subData.graceDaysRemaining} day(s) left
              </span>
            )}
            {subData?.isHardLocked && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-rose-600 text-white">
                Hard Lockwall Active (Day 4+)
              </span>
            )}
            {!subData?.isGracePeriod && !subData?.isHardLocked && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                Workspace Active & Unrestricted
              </span>
            )}
          </div>
        </div>

        <p className="text-xs text-spruce-600">
          Option B Rules: When a paid subscription expires, a persistent amber warning banner appears for 3 days (&quot;Expires in X days — Renew now&quot;). On Day 4+, access to deals, contacts, and pipelines is hard locked until renewed via YOUPI UPI.
        </p>

        <div className="pt-2 border-t border-amber-200/70 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-spruce-700">Simulate State:</span>
          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              const res = await (await import('@/services/billing/billing-service')).simulateExpiryService('GRACE_DAY_1');
              setSubData(res);
              toast.info('Simulated Grace Period: Day 1 (3 days remaining). Banner active!');
            }}
            className="text-[11px] h-7 px-2.5 bg-white border-amber-300 hover:bg-amber-50 text-amber-900"
          >
            Grace Day 1 (3 days left)
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              const res = await (await import('@/services/billing/billing-service')).simulateExpiryService('GRACE_DAY_2');
              setSubData(res);
              toast.info('Simulated Grace Period: Day 2 (2 days remaining). Banner active!');
            }}
            className="text-[11px] h-7 px-2.5 bg-white border-amber-300 hover:bg-amber-50 text-amber-900"
          >
            Grace Day 2 (2 days left)
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              const res = await (await import('@/services/billing/billing-service')).simulateExpiryService('GRACE_DAY_3');
              setSubData(res);
              toast.info('Simulated Grace Period: Day 3 (1 day left). Banner active!');
            }}
            className="text-[11px] h-7 px-2.5 bg-white border-amber-300 hover:bg-amber-50 text-amber-900"
          >
            Grace Day 3 (1 day left)
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              const res = await (await import('@/services/billing/billing-service')).simulateExpiryService('HARD_LOCK');
              setSubData(res);
              toast.warning('Simulated Day 4+ Hard Lockout! Lockwall engaged.');
            }}
            className="text-[11px] h-7 px-2.5 bg-rose-50 border-rose-300 hover:bg-rose-100 text-rose-900 font-bold"
          >
            Hard Lockwall (Day 4+)
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={async () => {
              const res = await (await import('@/services/billing/billing-service')).simulateExpiryService('RESET_ACTIVE');
              setSubData(res);
              toast.success('Reset to Active plan (30 days valid). Workspace unlocked!');
            }}
            className="text-[11px] h-7 px-2.5 bg-emerald-50 border-emerald-300 hover:bg-emerald-100 text-emerald-900 font-bold"
          >
            Reset Active (30 Days)
          </Button>
        </div>
      </div>

      {/* Pricing Matrix */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-spruce-900">Available Workspace Plans</h2>
          <p className="text-xs text-spruce-500">
            Switch between plans anytime with instant UPI activation.
          </p>
        </div>
        <PricingMatrix currentSub={subData} onRefresh={loadData} />
      </div>

      {/* Payment Orders & Invoices History */}
      {orders.length > 0 && (
        <div className="bg-white rounded-sm border border-charcoal-100 shadow-2xs overflow-hidden">
          <div className="px-6 py-4 bg-[#f8f6f0] border-b border-charcoal-100 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-spruce-900 flex items-center gap-2">
              <Receipt className="size-4 text-spruce-600" />
              UPI Transaction & Invoice Receipts
            </h3>
            <span className="text-[11px] text-spruce-500">0% Gateway Deductions</span>
          </div>

          <div className="divide-y divide-charcoal-100">
            {orders.map((ord) => (
              <div key={ord.id} className="p-4 flex items-center justify-between text-xs hover:bg-[#fffdf8]">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-spruce-900">{ord?.plan || 'PRO'} Plan</span>
                    <span className="text-spruce-500">({(ord?.billingCycle || 'MONTHLY').toLowerCase()})</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        ord.status === 'SUCCESS'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {ord.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-spruce-500 font-mono">
                    Order ID: {ord.orderId} {ord.utr && `• UTR: ${ord.utr}`}
                  </p>
                </div>

                <div className="text-right">
                  <span className="font-bold text-spruce-900">₹{ord.amountRupees}</span>
                  <p className="text-[10.5px] text-spruce-400">
                    {new Date(ord.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
