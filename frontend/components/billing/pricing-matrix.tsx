'use client';

import React, { useState } from 'react';
import {
  Check,
  Zap,
  Sparkles,
  ArrowRight,
  Shield,
  Layers,
  Users,
  Workflow,
  Globe,
  Receipt,
  MessageSquare,
  Timer,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  CurrentSubscriptionResponse,
  createPaymentOrderService,
  CreatePaymentOrderResponse,
} from '@/services/billing/billing-service';
import { YoupiCheckoutModal } from './youpi-checkout-modal';

interface PricingMatrixProps {
  currentSub: CurrentSubscriptionResponse | null;
  onRefresh: () => void;
}

export function PricingMatrix({ currentSub, onRefresh }: PricingMatrixProps) {
  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'YEARLY'>('YEARLY');
  const [activeOrder, setActiveOrder] = useState<CreatePaymentOrderResponse | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCreatingOrder, setIsCreatingOrder] = useState<string | null>(null);

  const handleSelectPlan = async (planKey: 'PRO' | 'GROWTH') => {
    try {
      setIsCreatingOrder(planKey);
      const order = await createPaymentOrderService({
        plan: planKey,
        billingCycle,
      });

      setActiveOrder(order);
      setIsModalOpen(true);
    } catch {
      toast.error('Unable to initiate checkout. Please try again.');
    } finally {
      setIsCreatingOrder(null);
    }
  };

  const currentPlanKey = currentSub?.subscription?.plan || 'FREE';
  const isCurrentActive = currentSub?.subscription?.status === 'ACTIVE';

  return (
    <div className="space-y-8">
      {/* Billing Cycle Switcher */}
      <div className="flex flex-col items-center justify-center text-center">
        <div className="inline-flex items-center p-1 bg-[#eae6db] rounded-full border border-charcoal-100 shadow-2xs">
          <button
            type="button"
            onClick={() => setBillingCycle('MONTHLY')}
            className={`px-4 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer ${
              billingCycle === 'MONTHLY'
                ? 'bg-white text-spruce-900 shadow-xs'
                : 'text-spruce-600 hover:text-spruce-900'
            }`}
          >
            Monthly Billing
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('YEARLY')}
            className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-full transition-all cursor-pointer ${
              billingCycle === 'YEARLY'
                ? 'bg-white text-spruce-900 shadow-xs'
                : 'text-spruce-600 hover:text-spruce-900'
            }`}
          >
            <span>Annual Billing</span>
            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-300">
              Save ~17% • 2 Months Free
            </span>
          </button>
        </div>
        <p className="text-xs text-spruce-500 mt-2 font-normal">
          All paid plans include 0% gateway fees and instant activation via Indian UPI rails.
        </p>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {/* FREE PLAN */}
        <div className="flex flex-col justify-between p-6 bg-white rounded-sm border border-charcoal-100 shadow-2xs">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-spruce-500">
                Solopreneurs
              </span>
              {currentPlanKey === 'FREE' && isCurrentActive && (
                <span className="px-2 py-0.5 bg-spruce-100 text-spruce-800 text-[10.5px] font-medium rounded">
                  Current Plan
                </span>
              )}
            </div>
            <h3 className="text-xl font-semibold text-spruce-900">Free Starter</h3>
            <p className="text-xs text-spruce-500 mt-1 min-h-[32px]">
              Organize contacts and move away from messy spreadsheets.
            </p>

            <div className="mt-5 pb-5 border-b border-charcoal-100">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold tracking-tight text-spruce-900">₹0</span>
                <span className="text-xs text-spruce-500">/ forever</span>
              </div>
              <p className="text-[11px] text-spruce-400 mt-1">No credit card or payment needed</p>
            </div>

            <div className="mt-5 space-y-2.5">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-spruce-700">
                Included Features:
              </p>
              <ul className="space-y-2 text-xs text-spruce-700">
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span><strong>1 User</strong> included</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span><strong>1 Sales Pipeline</strong> with Kanban</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span>Up to 200 Contacts & 50 Deals</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span>Activity Timeline & Notes</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span>Tasks & reminders</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8">
            <Button
              variant="outline"
              disabled={currentPlanKey === 'FREE' && isCurrentActive}
              className="w-full text-xs h-10 border-charcoal-100 text-spruce-800 hover:bg-[#faf7ee]"
            >
              {currentPlanKey === 'FREE' && isCurrentActive ? 'Active Plan' : 'Free Forever'}
            </Button>
          </div>
        </div>

        {/* PRO PLAN (The Cash Cow) */}
        <div className="flex flex-col justify-between p-6 bg-[#fffef9] rounded-sm border-2 border-emerald-600/70 shadow-md relative">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-0.5 rounded-full shadow-xs flex items-center gap-1">
            <Sparkles className="size-3" />
            Most Popular For Sales Teams
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Active Sales Teams
              </span>
              {currentPlanKey === 'PRO' && isCurrentActive && (
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10.5px] font-medium rounded border border-emerald-300">
                  Current Plan
                </span>
              )}
            </div>
            <h3 className="text-xl font-semibold text-spruce-900">Pro Sales Team</h3>
            <p className="text-xs text-spruce-600 mt-1 min-h-[32px]">
              Complete deal execution, nurture queues, and call logging for 2–5 reps.
            </p>

            <div className="mt-5 pb-5 border-b border-charcoal-100">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold tracking-tight text-spruce-900">
                  {billingCycle === 'YEARLY' ? '₹9,999' : '₹999'}
                </span>
                <span className="text-xs text-spruce-500">
                  {billingCycle === 'YEARLY' ? '/ year' : '/ month'}
                </span>
              </div>
              <p className="text-[11px] text-emerald-700 font-medium mt-1">
                {billingCycle === 'YEARLY'
                  ? 'Includes 2 Months Free (Save ₹1,989)'
                  : 'Billed monthly • Cancel anytime'}
              </p>
            </div>

            <div className="mt-5 space-y-2.5">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-spruce-700">
                Everything in Free, plus:
              </p>
              <ul className="space-y-2 text-xs text-spruce-700">
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span><strong>Up to 5 Users included</strong> (No per-seat fees!)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span><strong>3 Sales Pipelines</strong> with custom stages</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span><strong>Custom Properties</strong> (JSONB attributes)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span><strong>Nurture Queue</strong> automated cadence</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span>Twilio softphone dialer & call logs</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span>Gmail & Outlook email tracking</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span>Saved views, nested filters & CSV export</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8">
            <Button
              onClick={() => handleSelectPlan('PRO')}
              disabled={isCreatingOrder === 'PRO' || (currentPlanKey === 'PRO' && isCurrentActive)}
              className="w-full text-xs h-10 bg-emerald-700 hover:bg-emerald-800 text-white font-medium shadow-xs"
            >
              {currentPlanKey === 'PRO' && isCurrentActive ? (
                'Current Plan Active'
              ) : (
                <>
                  <Zap className="size-3.5 mr-1.5" />
                  {isCreatingOrder === 'PRO' ? 'Preparing Checkout...' : 'Upgrade with YOUPI UPI'}
                </>
              )}
            </Button>
          </div>
        </div>

        {/* GROWTH PLAN */}
        <div className="flex flex-col justify-between p-6 bg-white rounded-sm border border-charcoal-100 shadow-2xs">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-spruce-600">
                Scaling Operations
              </span>
              {currentPlanKey === 'GROWTH' && isCurrentActive && (
                <span className="px-2 py-0.5 bg-spruce-100 text-spruce-800 text-[10.5px] font-medium rounded border border-spruce-300">
                  Current Plan
                </span>
              )}
            </div>
            <h3 className="text-xl font-semibold text-spruce-900">Growth & Business OS</h3>
            <p className="text-xs text-spruce-600 mt-1 min-h-[32px]">
              Full operational power: website lead capture, ERP billing, WhatsApp, and SLAs.
            </p>

            <div className="mt-5 pb-5 border-b border-charcoal-100">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold tracking-tight text-spruce-900">
                  {billingCycle === 'YEARLY' ? '₹24,999' : '₹2,499'}
                </span>
                <span className="text-xs text-spruce-500">
                  {billingCycle === 'YEARLY' ? '/ year' : '/ month'}
                </span>
              </div>
              <p className="text-[11px] text-emerald-700 font-medium mt-1">
                {billingCycle === 'YEARLY'
                  ? 'Includes 2 Months Free (Save ₹4,989)'
                  : 'Billed monthly • Complete ecosystem'}
              </p>
            </div>

            <div className="mt-5 space-y-2.5">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-spruce-700">
                Everything in Pro, plus:
              </p>
              <ul className="space-y-2 text-xs text-spruce-700">
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span><strong>Up to 15 Users included</strong></span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span><strong>Unlimited Sales Pipelines</strong></span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span><strong>Rhinover MagnetSDK</strong> website capture</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span><strong>ERPNext Quotations & Invoices</strong> sync</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span>Custom verified sender domains (DKIM/SPF)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span>Meta WhatsApp Cloud API integration</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-emerald-600 shrink-0" />
                  <span>SLA countdown timers & Territory routing</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8">
            <Button
              onClick={() => handleSelectPlan('GROWTH')}
              disabled={isCreatingOrder === 'GROWTH' || (currentPlanKey === 'GROWTH' && isCurrentActive)}
              className="w-full text-xs h-10 bg-[#123e34] hover:bg-[#1b5144] text-white font-medium shadow-xs"
            >
              {currentPlanKey === 'GROWTH' && isCurrentActive ? (
                'Current Plan Active'
              ) : (
                <>
                  <Zap className="size-3.5 mr-1.5" />
                  {isCreatingOrder === 'GROWTH' ? 'Preparing Checkout...' : 'Upgrade to Growth'}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Feature Comparison Matrix Table */}
      <div className="mt-12 bg-white rounded-sm border border-charcoal-100 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 bg-[#f8f6f0] border-b border-charcoal-100 flex items-center justify-between">
          <h4 className="text-sm font-semibold text-spruce-900 flex items-center gap-2">
            <Layers className="size-4 text-spruce-700" />
            Detailed Feature Comparison Matrix
          </h4>
          <span className="text-[11px] text-spruce-600">Zero hidden fees or per-contact surcharges</span>
        </div>

        <div className="divide-y divide-charcoal-100 text-xs">
          {/* Row: Team Members */}
          <div className="grid grid-cols-4 p-3.5 hover:bg-[#fffdf8]">
            <span className="font-medium text-spruce-900 flex items-center gap-1.5">
              <Users className="size-3.5 text-spruce-500" /> Team Members Included
            </span>
            <span className="text-center text-spruce-600">1 User</span>
            <span className="text-center font-semibold text-emerald-800">5 Users</span>
            <span className="text-center font-semibold text-spruce-900">15 Users</span>
          </div>

          {/* Row: Sales Pipelines */}
          <div className="grid grid-cols-4 p-3.5 hover:bg-[#fffdf8]">
            <span className="font-medium text-spruce-900 flex items-center gap-1.5">
              <Workflow className="size-3.5 text-spruce-500" /> Sales Pipelines
            </span>
            <span className="text-center text-spruce-600">1 Pipeline</span>
            <span className="text-center font-medium text-spruce-900">3 Pipelines</span>
            <span className="text-center font-bold text-emerald-800">Unlimited</span>
          </div>

          {/* Row: MagnetSDK */}
          <div className="grid grid-cols-4 p-3.5 hover:bg-[#fffdf8]">
            <span className="font-medium text-spruce-900 flex items-center gap-1.5">
              <Globe className="size-3.5 text-spruce-500" /> Website Lead Capture (MagnetSDK)
            </span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center font-semibold text-emerald-700">Included</span>
          </div>

          {/* Row: ERPNext Sync */}
          <div className="grid grid-cols-4 p-3.5 hover:bg-[#fffdf8]">
            <span className="font-medium text-spruce-900 flex items-center gap-1.5">
              <Receipt className="size-3.5 text-spruce-500" /> ERPNext Quotations & Tax Invoices
            </span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center font-semibold text-emerald-700">Included</span>
          </div>

          {/* Row: WhatsApp Integration */}
          <div className="grid grid-cols-4 p-3.5 hover:bg-[#fffdf8]">
            <span className="font-medium text-spruce-900 flex items-center gap-1.5">
              <MessageSquare className="size-3.5 text-spruce-500" /> Meta WhatsApp Cloud API
            </span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center font-semibold text-emerald-700">Included</span>
          </div>

          {/* Row: SLAs & Territories */}
          <div className="grid grid-cols-4 p-3.5 hover:bg-[#fffdf8]">
            <span className="font-medium text-spruce-900 flex items-center gap-1.5">
              <Timer className="size-3.5 text-spruce-500" /> Speed-to-Lead SLAs & Territories
            </span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center font-semibold text-emerald-700">Included</span>
          </div>

          {/* Row: Payment Rails */}
          <div className="grid grid-cols-4 p-3.5 hover:bg-[#fffdf8]">
            <span className="font-medium text-spruce-900 flex items-center gap-1.5">
              <Zap className="size-3.5 text-spruce-500" /> Payment & Settlement Engine
            </span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center text-emerald-700 font-medium">YOUPI 0% UPI</span>
            <span className="text-center text-emerald-700 font-medium">YOUPI 0% UPI</span>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      <YoupiCheckoutModal
        order={activeOrder}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onPaymentSuccess={() => {
          setIsModalOpen(false);
          onRefresh();
        }}
      />
    </div>
  );
}
