'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  Zap,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Users,
  Workflow,
  Globe,
  Receipt,
  MessageSquare,
  PhoneCall,
  Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useCurrentUserDetailsApi } from '@/hooks/http-api/users/useCurrentUserDetailsFetchApi';
import {
  getCurrentSubscriptionService,
  createPaymentOrderService,
  selectFreePlanService,
  CreatePaymentOrderResponse,
} from '@/services/billing/billing-service';
import { YoupiCheckoutModal } from '@/components/billing/youpi-checkout-modal';
import { ROUTES } from '@/constants/routes';

export default function SelectPlanPage() {
  const router = useRouter();
  const { data: userData, isLoading: isUserLoading } = useCurrentUserDetailsApi();
  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'YEARLY'>('YEARLY');
  const [activeOrder, setActiveOrder] = useState<CreatePaymentOrderResponse | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isCreatingOrder, setIsCreatingOrder] = useState<string | null>(null);
  const [isActivatingFree, setIsActivatingFree] = useState(false);

  const activeOrg = userData?.organizations?.[0];
  const activeOrgId = activeOrg?.id;

  // Handle Free Starter selection
  const handleSelectFree = async () => {
    try {
      setIsActivatingFree(true);
      await selectFreePlanService();

      if (activeOrgId) {
        localStorage.setItem(`rhinover_plan_selected_org_${activeOrgId}`, 'FREE');
      }

      toast.success('Started on Free Starter tier! Welcome to Rhinover CRM.');
      window.location.href = ROUTES.DEALS.url;
    } catch {
      toast.error('Unable to activate Free tier. Please try again.');
    } finally {
      setIsActivatingFree(false);
    }
  };

  // Handle Paid plan selection (Pro or Growth)
  const handleSelectPaid = async (planKey: 'PRO' | 'GROWTH') => {
    try {
      setIsCreatingOrder(planKey);
      const order = await createPaymentOrderService({
        plan: planKey,
        billingCycle,
      });

      setActiveOrder(order);
      setIsCheckoutOpen(true);
    } catch {
      toast.error('Unable to initiate YOUPI UPI checkout. Please try again.');
    } finally {
      setIsCreatingOrder(null);
    }
  };

  // Handle Payment success callback
  const handlePaymentSuccess = () => {
    if (activeOrgId) {
      localStorage.setItem(`rhinover_plan_selected_org_${activeOrgId}`, 'PAID');
    }
    setIsCheckoutOpen(false);
    toast.success('Workspace upgraded successfully! Redirecting to deals...');
    setTimeout(() => {
      window.location.href = ROUTES.DEALS.url;
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#fffcf6] text-spruce-950 flex flex-col justify-between">
      {/* Top Header */}
      <header className="border-b border-charcoal-100 bg-white px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-sm bg-[#123e34] flex items-center justify-center font-bold text-white tracking-wider text-base shadow-xs">
              R
            </div>
            <div>
              <span className="font-bold tracking-tight text-lg text-spruce-900">Rhinover CRM</span>
              <span className="ml-2 text-[10px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full uppercase tracking-wider">
                Workspace Setup
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-spruce-600">
            <span>Logged in as:</span>
            <span className="font-semibold text-spruce-900 bg-[#f5f2e9] px-2.5 py-1 rounded">
              {userData?.email || 'Active User'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-10 md:py-14 space-y-10">
        {/* Progress & Headline */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-800 border border-emerald-500/20">
            <Sparkles className="size-3.5 text-emerald-600" />
            Step 2 of 2: Select Your Subscription Plan
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-spruce-900">
            Choose the Perfect Plan for Your Team
          </h1>
          <p className="text-sm md:text-base text-spruce-600">
            Activate your workspace for <strong>{activeOrg?.name || 'your organisation'}</strong>. All paid plans include instant zero-fee Indian UPI checkout.
          </p>

          {/* Billing Cycle Toggle */}
          <div className="pt-3 flex items-center justify-center">
            <div className="inline-flex items-center p-1 bg-[#f5f2e9] rounded-lg border border-charcoal-200">
              <button
                type="button"
                onClick={() => setBillingCycle('MONTHLY')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${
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
                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all flex items-center gap-1.5 ${
                  billingCycle === 'YEARLY'
                    ? 'bg-white text-spruce-900 shadow-xs'
                    : 'text-spruce-600 hover:text-spruce-900'
                }`}
              >
                Annual Billing
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                  Save ~17% (2 Mo Free)
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* 3 Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {/* Card 1: Free Starter */}
          <div className="rounded-xl border border-charcoal-200 bg-white p-6 md:p-8 flex flex-col justify-between shadow-xs hover:border-spruce-400 transition-all">
            <div className="space-y-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-spruce-600 bg-charcoal-100/70 px-2.5 py-1 rounded">
                  Starter Tier
                </span>
                <h3 className="text-xl font-bold text-spruce-900 mt-2">Free Starter</h3>
                <p className="text-xs text-spruce-600 mt-1">
                  For solo founders & small teams test-driving Rhinover.
                </p>
              </div>

              <div className="pt-2 border-t border-charcoal-100">
                <span className="text-3xl font-extrabold text-spruce-900">₹0</span>
                <span className="text-xs text-spruce-500 font-normal"> / forever</span>
              </div>

              <ul className="space-y-2.5 pt-2 text-xs text-spruce-700">
                <li className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-600 shrink-0" />
                  <span><strong>1 User Seat</strong></span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-600 shrink-0" />
                  <span><strong>1 Deal Pipeline</strong></span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-600 shrink-0" />
                  <span>250 Contacts & 50 Deals</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-600 shrink-0" />
                  <span>Interactive Kanban Board</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-600 shrink-0" />
                  <span>Basic Task Scheduling</span>
                </li>
              </ul>
            </div>

            <Button
              variant="outline"
              onClick={handleSelectFree}
              disabled={isActivatingFree}
              className="mt-8 w-full border-charcoal-200 text-spruce-800 hover:bg-[#f5f2e9] font-semibold text-xs h-10 rounded-md"
            >
              {isActivatingFree ? 'Activating...' : 'Continue with Free Starter'}
            </Button>
          </div>

          {/* Card 2: Pro Sales Team */}
          <div className="relative rounded-xl border-2 border-emerald-500 bg-gradient-to-b from-emerald-50/40 via-white to-white p-6 md:p-8 flex flex-col justify-between shadow-lg scale-[1.02]">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[11px] font-bold uppercase tracking-wider px-3.5 py-1 rounded-full shadow-sm flex items-center gap-1">
              <Zap className="size-3 fill-white" />
              Most Popular • 5 Seats
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded">
                  Closing Teams
                </span>
                <h3 className="text-xl font-bold text-spruce-900 mt-2">Pro Sales Team</h3>
                <p className="text-xs text-spruce-600 mt-1">
                  High-velocity pipeline with Twilio dialing & WhatsApp.
                </p>
              </div>

              <div className="pt-2 border-t border-emerald-200/60">
                <span className="text-3xl font-extrabold text-spruce-900">
                  ₹{billingCycle === 'YEARLY' ? '9,999' : '999'}
                </span>
                <span className="text-xs text-spruce-500 font-normal">
                  /{billingCycle === 'YEARLY' ? 'year' : 'month'}
                </span>
              </div>

              <ul className="space-y-2.5 pt-2 text-xs text-spruce-800">
                <li className="flex items-center gap-2 font-medium">
                  <Check className="size-4 text-emerald-600 shrink-0" />
                  <span><strong>5 User Seats</strong> included</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <Check className="size-4 text-emerald-600 shrink-0" />
                  <span><strong>5 Sales Pipelines</strong></span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <PhoneCall className="size-4 text-emerald-600 shrink-0" />
                  <span>Twilio Dialing & 1-Click Calls</span>
                </li>
                <li className="flex items-center gap-2 font-medium">
                  <MessageSquare className="size-4 text-emerald-600 shrink-0" />
                  <span>WhatsApp 1-Click Messaging</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-600 shrink-0" />
                  <span>5,000 Contacts & 1,000 Deals</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-600 shrink-0" />
                  <span>Custom Properties & CSV Export</span>
                </li>
              </ul>
            </div>

            <Button
              onClick={() => handleSelectPaid('PRO')}
              disabled={isCreatingOrder === 'PRO'}
              className="mt-8 w-full bg-[#123e34] hover:bg-[#1a5547] text-white font-bold text-xs h-11 rounded-md shadow-md flex items-center justify-center gap-2 transition-transform hover:scale-[1.01]"
            >
              <Zap className="size-4 text-emerald-400 fill-emerald-400" />
              {isCreatingOrder === 'PRO' ? 'Creating Order...' : 'Upgrade to Pro — Instant UPI'}
            </Button>
          </div>

          {/* Card 3: Growth & Business OS */}
          <div className="rounded-xl border border-charcoal-200 bg-white p-6 md:p-8 flex flex-col justify-between shadow-xs hover:border-spruce-700/50 transition-all">
            <div className="space-y-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-spruce-800 bg-[#f0ebe0] px-2.5 py-1 rounded">
                  Scale & Automate
                </span>
                <h3 className="text-xl font-bold text-spruce-900 mt-2">Growth & Business OS</h3>
                <p className="text-xs text-spruce-600 mt-1">
                  Multi-department operations with ERPNext accounting.
                </p>
              </div>

              <div className="pt-2 border-t border-charcoal-100">
                <span className="text-3xl font-extrabold text-spruce-900">
                  ₹{billingCycle === 'YEARLY' ? '24,999' : '2,499'}
                </span>
                <span className="text-xs text-spruce-500 font-normal">
                  /{billingCycle === 'YEARLY' ? 'year' : 'month'}
                </span>
              </div>

              <ul className="space-y-2.5 pt-2 text-xs text-spruce-700">
                <li className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-600 shrink-0" />
                  <span><strong>Up to 25 Seats</strong></span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-600 shrink-0" />
                  <span><strong>20 Sales Pipelines</strong></span>
                </li>
                <li className="flex items-center gap-2">
                  <Sparkles className="size-4 text-emerald-600 shrink-0" />
                  <span>ERPNext Bi-Directional Sync</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-600 shrink-0" />
                  <span>Lead Webhook Ingestion</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-600 shrink-0" />
                  <span>50,000 Contacts & 10,000 Deals</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="size-4 text-emerald-600 shrink-0" />
                  <span>Priority 24/7 SLA Support</span>
                </li>
              </ul>
            </div>

            <Button
              onClick={() => handleSelectPaid('GROWTH')}
              disabled={isCreatingOrder === 'GROWTH'}
              className="mt-8 w-full bg-spruce-900 hover:bg-spruce-950 text-white font-bold text-xs h-10 rounded-md shadow-xs flex items-center justify-center gap-2"
            >
              <Zap className="size-4 text-emerald-400 fill-emerald-400" />
              {isCreatingOrder === 'GROWTH' ? 'Creating Order...' : 'Upgrade to Growth — Instant UPI'}
            </Button>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="p-4 bg-white rounded-lg border border-charcoal-100 flex flex-wrap items-center justify-around gap-4 text-xs text-spruce-700">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-emerald-600" />
            <span>Sovereign NPCI UPI Rails (0% Gateway Fee)</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="size-4 text-emerald-600" />
            <span>Instant Bank-to-Bank Settlement</span>
          </div>
          <div className="flex items-center gap-2">
            <Receipt className="size-4 text-emerald-600" />
            <span>Official GST Compliant Receipts</span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-charcoal-100 bg-white py-5 text-center text-xs text-spruce-500">
        Rhinover CRM • Powered by YOUPI Sovereign Indian Payment Gateway • VPA: atharva.shashikant.karval@okicici
      </footer>

      {/* YOUPI Checkout Modal */}
      <YoupiCheckoutModal
        order={activeOrder}
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
}
