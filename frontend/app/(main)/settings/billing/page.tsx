'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  Workflow,
  ArrowLeft,
  RefreshCw,
  Receipt,
  Zap,
  CheckCircle2,
  Calendar,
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
    <div className="w-full max-w-7xl mx-auto space-y-8 pb-16">
      {/* Page Header */}
      <div className="pb-4 border-b border-charcoal-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] text-[11px] font-[475] tracking-wider uppercase bg-spruce-900/5 text-spruce-700 border border-spruce-700/20 mb-2">
            <Zap className="size-3.5 text-spruce-700" />
            Workspace Subscription & Plans
          </div>
          <h1 className="text-2xl sm:text-3xl font-[475] tracking-tight text-spruce-900">
            Billing & Subscriptions
          </h1>
          <p className="text-sm text-spruce-mist mt-1 font-[475]">
            Manage your Rhinover CRM plan tier, member seat allocations, and verified sovereign UPI invoices.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            onClick={loadData}
            disabled={isLoading}
            className="text-xs h-9 border border-charcoal-100 text-spruce-700 bg-white hover:bg-[#fbf9f4] rounded-full shadow-2xs font-[475] cursor-pointer"
          >
            <RefreshCw className={`size-3.5 mr-1.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Link href="/settings">
            <Button
              variant="outline"
              className="text-xs h-9 border border-charcoal-100 text-spruce-700 bg-white hover:bg-[#fbf9f4] rounded-full shadow-2xs font-[475] cursor-pointer"
            >
              <ArrowLeft className="size-3.5 mr-1.5" />
              Settings
            </Button>
          </Link>
        </div>
      </div>

      {/* Current Active Plan Overview Card */}
      {sub && (
        <div className="p-6 bg-pure-white rounded-[2px] border border-charcoal-100 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-charcoal-100">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-[475] text-spruce-900">
                  {plan?.name || sub?.plan || 'Free Starter'}
                </h2>
                <span
                  className={`text-[10.5px] font-[475] uppercase tracking-wider px-2 py-0.5 rounded-[2px] ${
                    (sub?.status || 'ACTIVE') === 'ACTIVE'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                      : 'bg-amber-50 text-amber-800 border border-amber-300'
                  }`}
                >
                  {sub?.status || 'ACTIVE'}
                </span>
                <span className="text-xs text-spruce-mist font-[475]">
                  ({(sub?.billingCycle || 'MONTHLY').toLowerCase()} cycle)
                </span>
              </div>
              <p className="text-xs text-spruce-mist mt-1 max-w-xl font-[475]">
                {plan?.tagline || 'Standard workspace subscription tier for Rhinover CRM.'}
              </p>
            </div>

            <div className="sm:text-right">
              <div className="text-2xl font-[475] text-spruce-900 tracking-tight">
                ₹{sub?.amountRupees || '0.00'}
                <span className="text-xs text-spruce-mist font-[475]">
                  /{(sub?.billingCycle || 'MONTHLY') === 'YEARLY' ? 'year' : 'month'}
                </span>
              </div>
              {sub?.endDate ? (
                <p className="text-xs text-spruce-mist mt-0.5 flex items-center sm:justify-end gap-1 font-[475]">
                  <Calendar className="size-3 text-spruce-500" />
                  Renews: {new Date(sub.endDate).toLocaleDateString()}
                </p>
              ) : (
                <p className="text-xs text-emerald-700 font-medium mt-0.5">
                  Lifetime Free Tier Active
                </p>
              )}
            </div>
          </div>

          {/* Usage Meters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
            <div className="p-4 rounded-[2px] bg-[#fbf9f4] border border-charcoal-100">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-[475] text-spruce-900 flex items-center gap-1.5">
                  <Users className="size-3.5 text-[#0b363b]" />
                  Team Members Allocation
                </span>
                <span className="font-semibold text-spruce-900">
                  {usage?.users.current || 1} / {sub.maxUsers} Users
                </span>
              </div>
              <div className="w-full bg-[#e8e4d9] h-2 rounded-[2px] overflow-hidden">
                <div
                  className="bg-[#0b363b] h-full rounded-[2px] transition-all"
                  style={{
                    width: `${Math.min(
                      100,
                      ((usage?.users.current || 1) / sub.maxUsers) * 100,
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="p-4 rounded-[2px] bg-[#fbf9f4] border border-charcoal-100">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-[475] text-spruce-900 flex items-center gap-1.5">
                  <Workflow className="size-3.5 text-[#0b363b]" />
                  Sales Pipelines Allowed
                </span>
                <span className="font-semibold text-spruce-900">
                  {usage?.pipelines.current || 1} / {sub.maxPipelines >= 999 ? 'Unlimited' : sub.maxPipelines} Pipelines
                </span>
              </div>
              <div className="w-full bg-[#e8e4d9] h-2 rounded-[2px] overflow-hidden">
                <div
                  className="bg-[#0b363b] h-full rounded-[2px] transition-all"
                  style={{
                    width: `${
                      sub.maxPipelines >= 999
                        ? 33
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
            <div className="pt-2 flex items-center justify-between text-xs text-spruce-mist border-t border-charcoal-100 font-[475]">
              <span>Verified UPI UTR Reference: <code className="font-mono text-spruce-900 font-bold">{sub.lastPaymentUtr}</code></span>
              <span className="text-emerald-700 font-medium flex items-center gap-1">
                <CheckCircle2 className="size-3.5" /> Settled via Sovereign PG
              </span>
            </div>
          )}
        </div>
      )}

      {/* Available Plans Grid */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-[475] text-spruce-900 tracking-tight">Available Workspace Plans</h2>
          <p className="text-xs text-spruce-mist font-[475]">
            Switch between tiers anytime with instant UPI activation and zero platform fees.
          </p>
        </div>
        <PricingMatrix currentSub={subData} onRefresh={loadData} />
      </div>

      {/* Invoices & Order Receipts */}
      {orders.length > 0 && (
        <div className="bg-pure-white rounded-[2px] border border-charcoal-100 shadow-2xs overflow-hidden w-full">
          <div className="px-6 py-4 bg-[#fbf9f4] border-b border-charcoal-100 flex items-center justify-between">
            <h3 className="text-sm font-[475] text-spruce-900 flex items-center gap-2">
              <Receipt className="size-4 text-spruce-700" />
              UPI Transaction & Invoice Receipts
            </h3>
            <span className="text-xs text-emerald-700 font-medium">0% Surcharge NPCI Rails</span>
          </div>

          <div className="divide-y divide-charcoal-100">
            {orders.map((ord) => (
              <div key={ord.id} className="p-4 flex items-center justify-between text-xs hover:bg-[#fffcf6] transition-colors">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-spruce-900">{ord?.plan || 'PRO'} Plan</span>
                    <span className="text-spruce-mist font-[475]">({(ord?.billingCycle || 'MONTHLY').toLowerCase()})</span>
                    <span
                      className={`text-[10px] font-[475] px-2 py-0.5 rounded-[2px] ${
                        ord.status === 'SUCCESS'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                          : 'bg-amber-50 text-amber-800 border border-amber-300'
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
                  <span className="font-[475] text-spruce-900 text-sm">₹{ord.amountRupees}</span>
                  <p className="text-[10.5px] text-spruce-400 font-[475]">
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
