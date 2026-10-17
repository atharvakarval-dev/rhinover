'use client';

import React, { useState } from 'react';
import {
  Check,
  Zap,
  Sparkles,
  Layers,
  Users,
  Workflow,
  Globe,
  Receipt,
  MessageSquare,
  Timer,
  ShieldCheck,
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
    <div className="w-full space-y-8">
      {/* Billing Cycle Switcher */}
      <div className="flex flex-col items-center justify-center text-center">
        <div className="inline-flex items-center p-1 bg-[#ede9de] rounded-full border border-charcoal-100 shadow-2xs">
          <button
            type="button"
            onClick={() => setBillingCycle('MONTHLY')}
            className={`px-5 py-1.5 text-xs font-[475] rounded-full transition-all cursor-pointer ${
              billingCycle === 'MONTHLY'
                ? 'bg-pure-white text-spruce-900 shadow-xs'
                : 'text-spruce-mist hover:text-spruce-900'
            }`}
          >
            Monthly Billing
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('YEARLY')}
            className={`flex items-center gap-1.5 px-5 py-1.5 text-xs font-[475] rounded-full transition-all cursor-pointer ${
              billingCycle === 'YEARLY'
                ? 'bg-pure-white text-spruce-900 shadow-xs'
                : 'text-spruce-mist hover:text-spruce-900'
            }`}
          >
            <span>Annual Billing</span>
            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-emerald-300">
              Save ~17% • 2 Months Free
            </span>
          </button>
        </div>
        <p className="text-xs text-spruce-mist mt-2 font-[475]">
          All paid plans include 0% gateway fees and instant activation via Indian UPI rails.
        </p>
      </div>

      {/* Pricing Cards Grid - Full 3-column span without dead space */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch w-full">
        {/* FREE STARTER PLAN */}
        <div className="flex flex-col justify-between p-6 sm:p-7 bg-pure-white rounded-[2px] border border-charcoal-100 shadow-2xs">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-spruce-500">
                Solopreneurs
              </span>
              {currentPlanKey === 'FREE' && isCurrentActive && (
                <span className="px-2 py-0.5 bg-spruce-700/10 text-spruce-700 text-[10.5px] font-[475] rounded-[2px] border border-spruce-700/20">
                  Current Plan
                </span>
              )}
            </div>
            <h3 className="text-2xl font-[475] text-spruce-900 tracking-tight">Free Starter</h3>
            <p className="text-xs text-spruce-mist mt-1 min-h-[32px] leading-relaxed">
              Essential contact management and single-pipeline deal tracking for small operations.
            </p>

            <div className="mt-5 pb-5 border-b border-charcoal-100">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-[475] tracking-tight text-spruce-900">₹0</span>
                <span className="text-xs text-spruce-mist">/ forever</span>
              </div>
              <p className="text-[11px] text-spruce-500 mt-1">No payment or credit card needed</p>
            </div>

            <div className="mt-5 space-y-2.5">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-spruce-700">
                Included Features:
              </p>
              <ul className="space-y-2 text-xs text-spruce-mist">
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span><strong>1 User</strong> seat included</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span><strong>1 Sales Pipeline</strong> with Kanban board</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span>Up to 200 Contacts & 50 Deals</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span>Activity Timeline & Notes</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span>Tasks, reminders & calendar view</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8">
            <Button
              variant="outline"
              disabled={currentPlanKey === 'FREE' && isCurrentActive}
              className="w-full text-xs h-10 border-charcoal-100 text-spruce-700 bg-white hover:bg-[#fbf9f4] rounded-full shadow-2xs font-[475] cursor-pointer"
            >
              {currentPlanKey === 'FREE' && isCurrentActive ? 'Active Plan' : 'Free Forever'}
            </Button>
          </div>
        </div>

        {/* PRO SALES TEAM PLAN */}
        <div className="flex flex-col justify-between p-6 sm:p-7 bg-[#fffdfa] rounded-[2px] border-2 border-[#0b363b] shadow-sm relative">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#0b363b]">
                Active Sales Teams
              </span>
              <div className="flex items-center gap-1.5">
                {currentPlanKey === 'PRO' && isCurrentActive ? (
                  <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10.5px] font-[475] rounded-[2px] border border-emerald-300">
                    Current Plan
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[2px] bg-[#0b363b] text-white text-[10px] font-semibold uppercase tracking-wider">
                    <Sparkles className="size-3 text-[#abffae]" />
                    Most Popular
                  </span>
                )}
              </div>
            </div>
            <h3 className="text-2xl font-[475] text-spruce-900 tracking-tight">Pro Sales Team</h3>
            <p className="text-xs text-spruce-mist mt-1 min-h-[32px] leading-relaxed">
              Complete deal execution, automated nurture queues, and softphone dialer for 2–5 reps.
            </p>

            <div className="mt-5 pb-5 border-b border-charcoal-100">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-[475] tracking-tight text-spruce-900">
                  {billingCycle === 'YEARLY' ? '₹9,999' : '₹999'}
                </span>
                <span className="text-xs text-spruce-mist">
                  {billingCycle === 'YEARLY' ? '/ year' : '/ month'}
                </span>
              </div>
              <p className="text-[11px] text-[#0b363b] font-medium mt-1">
                {billingCycle === 'YEARLY'
                  ? 'Includes 2 Months Free (Save ₹1,989)'
                  : 'Billed monthly • Cancel or pause anytime'}
              </p>
            </div>

            <div className="mt-5 space-y-2.5">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-spruce-700">
                Everything in Free, plus:
              </p>
              <ul className="space-y-2 text-xs text-spruce-mist">
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span><strong>Up to 5 Users included</strong> (Zero per-seat surcharges)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span><strong>3 Sales Pipelines</strong> with custom stages</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span><strong>Custom Properties</strong> (JSONB schema extensibility)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span><strong>Nurture Queue</strong> automated multichannel cadences</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span>Twilio softphone dialer & call audio logs</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span>Gmail & Outlook bidirectional email tracking</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span>Saved views, nested filters & CSV exports</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8">
            <Button
              onClick={() => handleSelectPlan('PRO')}
              disabled={isCreatingOrder === 'PRO' || (currentPlanKey === 'PRO' && isCurrentActive)}
              className="w-full text-xs h-10 bg-[#0b363b] hover:bg-[#032125] text-white font-[475] rounded-full shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              {currentPlanKey === 'PRO' && isCurrentActive ? (
                'Current Plan Active'
              ) : (
                <>
                  <Zap className="size-3.5 text-[#abffae]" />
                  {isCreatingOrder === 'PRO' ? 'Preparing Checkout...' : 'Upgrade with YOUPI UPI'}
                </>
              )}
            </Button>
          </div>
        </div>

        {/* GROWTH & BUSINESS OS PLAN */}
        <div className="flex flex-col justify-between p-6 sm:p-7 bg-pure-white rounded-[2px] border border-charcoal-100 shadow-2xs">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-spruce-500">
                Scaling Operations
              </span>
              {currentPlanKey === 'GROWTH' && isCurrentActive && (
                <span className="px-2 py-0.5 bg-spruce-700/10 text-spruce-700 text-[10.5px] font-[475] rounded-[2px] border border-spruce-700/20">
                  Current Plan
                </span>
              )}
            </div>
            <h3 className="text-2xl font-[475] text-spruce-900 tracking-tight">Growth & Business OS</h3>
            <p className="text-xs text-spruce-mist mt-1 min-h-[32px] leading-relaxed">
              Full enterprise capability: website lead capture, ERPNext sync, WhatsApp API, and SLAs.
            </p>

            <div className="mt-5 pb-5 border-b border-charcoal-100">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-[475] tracking-tight text-spruce-900">
                  {billingCycle === 'YEARLY' ? '₹24,999' : '₹2,499'}
                </span>
                <span className="text-xs text-spruce-mist">
                  {billingCycle === 'YEARLY' ? '/ year' : '/ month'}
                </span>
              </div>
              <p className="text-[11px] text-[#0b363b] font-medium mt-1">
                {billingCycle === 'YEARLY'
                  ? 'Includes 2 Months Free (Save ₹4,989)'
                  : 'Billed monthly • Complete ecosystem access'}
              </p>
            </div>

            <div className="mt-5 space-y-2.5">
              <p className="text-[11px] uppercase tracking-wider font-semibold text-spruce-700">
                Everything in Pro, plus:
              </p>
              <ul className="space-y-2 text-xs text-spruce-mist">
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span><strong>Up to 15 Users included</strong></span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span><strong>Unlimited Sales Pipelines</strong></span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span><strong>Rhinover MagnetSDK</strong> real-time website capture</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span><strong>ERPNext Quotations & Invoices</strong> two-way sync</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span>Custom verified sender domains (DKIM / SPF)</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span>Meta WhatsApp Cloud API integration</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-3.5 text-[#0b363b] shrink-0" />
                  <span>Speed-to-lead SLA timers & Territory routing</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8">
            <Button
              onClick={() => handleSelectPlan('GROWTH')}
              disabled={isCreatingOrder === 'GROWTH' || (currentPlanKey === 'GROWTH' && isCurrentActive)}
              className="w-full text-xs h-10 bg-[#032125] hover:bg-[#00191c] text-white font-[475] rounded-full shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              {currentPlanKey === 'GROWTH' && isCurrentActive ? (
                'Current Plan Active'
              ) : (
                <>
                  <Zap className="size-3.5 text-[#abffae]" />
                  {isCreatingOrder === 'GROWTH' ? 'Preparing Checkout...' : 'Upgrade to Growth'}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Feature Comparison Matrix Table - Clean, full-width Customer.io layout */}
      <div className="mt-12 bg-pure-white rounded-[2px] border border-charcoal-100 shadow-2xs overflow-hidden w-full">
        <div className="px-6 py-4 bg-[#fbf9f4] border-b border-charcoal-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h4 className="text-sm font-[475] text-spruce-900 flex items-center gap-2 tracking-tight">
            <Layers className="size-4 text-spruce-700" />
            Detailed Feature Comparison Matrix
          </h4>
          <span className="text-[11px] text-spruce-mist flex items-center gap-1 font-[475]">
            <ShieldCheck className="size-3.5 text-emerald-700" />
            Zero hidden fees or per-contact surcharges
          </span>
        </div>

        <div className="divide-y divide-charcoal-100 text-xs">
          {/* Header Row */}
          <div className="grid grid-cols-4 p-4 bg-[#f8f6f0] text-spruce-700 font-semibold text-[11px] uppercase tracking-wider">
            <span>Capability / Feature</span>
            <span className="text-center">Free Starter</span>
            <span className="text-center text-[#0b363b]">Pro Sales Team</span>
            <span className="text-center text-spruce-900">Growth OS</span>
          </div>

          {/* Row: Team Members */}
          <div className="grid grid-cols-4 p-3.5 hover:bg-[#fffcf6] transition-colors items-center">
            <span className="font-[475] text-spruce-900 flex items-center gap-1.5">
              <Users className="size-3.5 text-spruce-500" /> Team Members Included
            </span>
            <span className="text-center text-spruce-mist">1 User</span>
            <span className="text-center font-semibold text-[#0b363b]">5 Users</span>
            <span className="text-center font-semibold text-spruce-900">15 Users</span>
          </div>

          {/* Row: Sales Pipelines */}
          <div className="grid grid-cols-4 p-3.5 hover:bg-[#fffcf6] transition-colors items-center">
            <span className="font-[475] text-spruce-900 flex items-center gap-1.5">
              <Workflow className="size-3.5 text-spruce-500" /> Sales Pipelines
            </span>
            <span className="text-center text-spruce-mist">1 Pipeline</span>
            <span className="text-center font-medium text-spruce-900">3 Pipelines</span>
            <span className="text-center font-bold text-emerald-800">Unlimited</span>
          </div>

          {/* Row: Custom Properties */}
          <div className="grid grid-cols-4 p-3.5 hover:bg-[#fffcf6] transition-colors items-center">
            <span className="font-[475] text-spruce-900 flex items-center gap-1.5">
              <Layers className="size-3.5 text-spruce-500" /> Custom JSONB Attributes
            </span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center font-semibold text-emerald-700">Included</span>
            <span className="text-center font-semibold text-emerald-700">Included</span>
          </div>

          {/* Row: MagnetSDK */}
          <div className="grid grid-cols-4 p-3.5 hover:bg-[#fffcf6] transition-colors items-center">
            <span className="font-[475] text-spruce-900 flex items-center gap-1.5">
              <Globe className="size-3.5 text-spruce-500" /> Website Capture (MagnetSDK)
            </span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center font-semibold text-emerald-700">Included</span>
          </div>

          {/* Row: ERPNext Sync */}
          <div className="grid grid-cols-4 p-3.5 hover:bg-[#fffcf6] transition-colors items-center">
            <span className="font-[475] text-spruce-900 flex items-center gap-1.5">
              <Receipt className="size-3.5 text-spruce-500" /> ERPNext Quotations & Tax Invoices
            </span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center font-semibold text-emerald-700">Included</span>
          </div>

          {/* Row: WhatsApp Integration */}
          <div className="grid grid-cols-4 p-3.5 hover:bg-[#fffcf6] transition-colors items-center">
            <span className="font-[475] text-spruce-900 flex items-center gap-1.5">
              <MessageSquare className="size-3.5 text-spruce-500" /> Meta WhatsApp Cloud API
            </span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center font-semibold text-emerald-700">Included</span>
          </div>

          {/* Row: SLAs & Territories */}
          <div className="grid grid-cols-4 p-3.5 hover:bg-[#fffcf6] transition-colors items-center">
            <span className="font-[475] text-spruce-900 flex items-center gap-1.5">
              <Timer className="size-3.5 text-spruce-500" /> Speed-to-Lead SLAs & Territories
            </span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center font-semibold text-emerald-700">Included</span>
          </div>

          {/* Row: Payment Rails */}
          <div className="grid grid-cols-4 p-3.5 hover:bg-[#fffcf6] transition-colors items-center">
            <span className="font-[475] text-spruce-900 flex items-center gap-1.5">
              <Zap className="size-3.5 text-spruce-500" /> Payment & Settlement Engine
            </span>
            <span className="text-center text-spruce-400">—</span>
            <span className="text-center text-emerald-700 font-medium">YOUPI 0% UPI</span>
            <span className="text-center text-emerald-700 font-medium">YOUPI 0% UPI</span>
          </div>
        </div>
      </div>

      {/* Single Checkout Modal */}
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
