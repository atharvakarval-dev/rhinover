'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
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
} from 'lucide-react';
import { toast } from 'sonner';
import { useCurrentUserDetailsApi } from '@/hooks/http-api/users/useCurrentUserDetailsFetchApi';
import {
  getCurrentSubscriptionService,
  createPaymentOrderService,
  selectFreePlanService,
  CurrentSubscriptionResponse,
  CreatePaymentOrderResponse,
} from '@/services/billing/billing-service';
import { YoupiCheckoutModal } from './youpi-checkout-modal';

export function PostRegistrationPlanModal() {
  const { data: userData, isLoading: isUserLoading } = useCurrentUserDetailsApi();
  const [subData, setSubData] = useState<CurrentSubscriptionResponse | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'YEARLY'>('YEARLY');
  const [activeOrder, setActiveOrder] = useState<CreatePaymentOrderResponse | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isCreatingOrder, setIsCreatingOrder] = useState<string | null>(null);

  const activeOrgId = userData?.organizations?.[0]?.id;

  useEffect(() => {
    if (isUserLoading || !activeOrgId) return;

    const checkPlanStatus = async () => {
      try {
        const sub = await getCurrentSubscriptionService();
        setSubData(sub);

        // If the org is on a paid plan (PRO or GROWTH) and active, do not show
        if (
          (sub.subscription?.plan === 'PRO' || sub.subscription?.plan === 'GROWTH') &&
          sub.subscription?.status === 'ACTIVE'
        ) {
          setIsOpen(false);
          return;
        }

        // Check if user has already explicitly chosen their plan for this organization
        const onboardingKey = `rhinover_plan_selected_org_${activeOrgId}`;
        const hasSelected = localStorage.getItem(onboardingKey);

        if (!hasSelected) {
          // Trigger the plan selection modal post-registration!
          setIsOpen(true);
        }
      } catch {
        // fail gracefully
      }
    };

    checkPlanStatus();
  }, [activeOrgId, isUserLoading]);

  const handleSelectFree = async () => {
    try {
      await selectFreePlanService();
    } catch {}
    if (activeOrgId) {
      localStorage.setItem(`rhinover_plan_selected_org_${activeOrgId}`, 'FREE');
    }
    setIsOpen(false);
    toast.success('Started on Free Starter tier. You can upgrade anytime in Settings.');
  };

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
      toast.error('Unable to initiate checkout. Please try again.');
    } finally {
      setIsCreatingOrder(null);
    }
  };

  const handlePaymentSuccess = () => {
    if (activeOrgId) {
      localStorage.setItem(`rhinover_plan_selected_org_${activeOrgId}`, 'PAID');
    }
    setIsCheckoutOpen(false);
    setIsOpen(false);
    toast.success('Workspace upgraded successfully! All limits unlocked.');
  };

  if (!isOpen) {
    return (
      <YoupiCheckoutModal
        order={activeOrder}
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onPaymentSuccess={handlePaymentSuccess}
      />
    );
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={() => {}}>
        <DialogContent
          className="sm:max-w-[840px] max-h-[90vh] overflow-y-auto p-0 border border-spruce-700/30 bg-[#fffdfa] shadow-2xl rounded-sm"
          onPointerDownOutside={(e) => e.preventDefault()}
        >
          {/* Header */}
          <div className="bg-[#123e34] px-8 py-6 text-white relative">
            <div className="flex items-center justify-between mb-1.5">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                <Sparkles className="size-3 text-emerald-400" />
                Step 2 of 2 • Activate Your Workspace
              </span>
              <span className="text-xs text-spruce-200 font-mono">0% Gateway Fees via UPI</span>
            </div>
            <DialogTitle className="text-2xl font-bold tracking-tight text-white">
              Choose Your Workspace Plan
            </DialogTitle>
            <DialogDescription className="text-xs text-spruce-200 mt-1 max-w-lg font-normal">
              Select how your team wants to manage deals and pipelines. Upgrade or change anytime.
            </DialogDescription>

            {/* Cycle Toggle inside Header */}
            <div className="mt-4 inline-flex items-center p-1 bg-spruce-900/60 rounded-full border border-spruce-700/50">
              <button
                type="button"
                onClick={() => setBillingCycle('MONTHLY')}
                className={`px-4 py-1 text-xs font-medium rounded-full transition-all cursor-pointer ${
                  billingCycle === 'MONTHLY'
                    ? 'bg-white text-spruce-900 shadow-xs'
                    : 'text-spruce-200 hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('YEARLY')}
                className={`flex items-center gap-1.5 px-4 py-1 text-xs font-medium rounded-full transition-all cursor-pointer ${
                  billingCycle === 'YEARLY'
                    ? 'bg-white text-spruce-900 shadow-xs'
                    : 'text-spruce-200 hover:text-white'
                }`}
              >
                <span>Annual Billing</span>
                <span className="bg-emerald-400 text-spruce-950 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
                  Save 2 Months Free
                </span>
              </button>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
            {/* FREE STARTER */}
            <div className="flex flex-col justify-between p-5 bg-white rounded-sm border border-charcoal-100 shadow-2xs">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-spruce-500">
                  Testing & Single User
                </span>
                <h3 className="text-lg font-bold text-spruce-900 mt-1">Free Starter</h3>
                <div className="mt-3 pb-3 border-b border-charcoal-100">
                  <span className="text-2xl font-bold text-spruce-900">₹0</span>
                  <span className="text-xs text-spruce-500 font-normal"> / forever</span>
                </div>
                <ul className="mt-4 space-y-2 text-xs text-spruce-700">
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span><strong>1 User</strong> included</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span><strong>1 Sales Pipeline</strong></span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span>200 Contacts & 50 Deals</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span>Activity timeline & notes</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6">
                <Button
                  variant="outline"
                  onClick={handleSelectFree}
                  className="w-full text-xs h-9 border-charcoal-100 text-spruce-800 hover:bg-[#faf7ee]"
                >
                  Continue with Free
                </Button>
              </div>
            </div>

            {/* PRO SALES TEAM */}
            <div className="flex flex-col justify-between p-5 bg-[#fffef9] rounded-sm border-2 border-emerald-600 shadow-md relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[9.5px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs flex items-center gap-1">
                <Sparkles className="size-2.5" />
                Most Popular
              </div>
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                  2–5 Sales Reps
                </span>
                <h3 className="text-lg font-bold text-spruce-900 mt-1">Pro Sales Team</h3>
                <div className="mt-3 pb-3 border-b border-charcoal-100">
                  <span className="text-2xl font-bold text-spruce-900">
                    {billingCycle === 'YEARLY' ? '₹9,999' : '₹999'}
                  </span>
                  <span className="text-xs text-spruce-500 font-normal">
                    {billingCycle === 'YEARLY' ? '/ yr' : '/ mo'}
                  </span>
                  <p className="text-[10px] text-emerald-700 font-medium mt-0.5">
                    {billingCycle === 'YEARLY' ? 'Save ₹1,989 (2 Months Free)' : 'Billed monthly'}
                  </p>
                </div>
                <ul className="mt-4 space-y-2 text-xs text-spruce-700">
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span><strong>Up to 5 Users</strong> included (₹0 extra seats)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span><strong>3 Sales Pipelines</strong></span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span>Custom Properties & JSONB fields</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span>Nurture Queue auto-cadences</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span>Twilio softphone & call logs</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6">
                <Button
                  onClick={() => handleSelectPaid('PRO')}
                  disabled={isCreatingOrder === 'PRO'}
                  className="w-full text-xs h-9 bg-emerald-700 hover:bg-emerald-800 text-white font-medium"
                >
                  <Zap className="size-3 mr-1" />
                  {isCreatingOrder === 'PRO' ? 'Preparing...' : 'Pay via YOUPI UPI'}
                </Button>
              </div>
            </div>

            {/* GROWTH & BUSINESS OS */}
            <div className="flex flex-col justify-between p-5 bg-white rounded-sm border border-charcoal-100 shadow-2xs">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-spruce-600">
                  Scale & Integrations
                </span>
                <h3 className="text-lg font-bold text-spruce-900 mt-1">Growth & Business OS</h3>
                <div className="mt-3 pb-3 border-b border-charcoal-100">
                  <span className="text-2xl font-bold text-spruce-900">
                    {billingCycle === 'YEARLY' ? '₹24,999' : '₹2,499'}
                  </span>
                  <span className="text-xs text-spruce-500 font-normal">
                    {billingCycle === 'YEARLY' ? '/ yr' : '/ mo'}
                  </span>
                  <p className="text-[10px] text-emerald-700 font-medium mt-0.5">
                    {billingCycle === 'YEARLY' ? 'Save ₹4,989 (2 Months Free)' : 'Billed monthly'}
                  </p>
                </div>
                <ul className="mt-4 space-y-2 text-xs text-spruce-700">
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span><strong>Up to 15 Users</strong> included</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span><strong>Unlimited Pipelines</strong></span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span>MagnetSDK Website Lead Capture</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span>ERPNext Invoicing & Quotations</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="size-3.5 text-emerald-600 shrink-0" />
                    <span>WhatsApp API & Speed SLAs</span>
                  </li>
                </ul>
              </div>
              <div className="mt-6">
                <Button
                  onClick={() => handleSelectPaid('GROWTH')}
                  disabled={isCreatingOrder === 'GROWTH'}
                  className="w-full text-xs h-9 bg-[#123e34] hover:bg-[#1a5547] text-white font-medium"
                >
                  <Zap className="size-3 mr-1" />
                  {isCreatingOrder === 'GROWTH' ? 'Preparing...' : 'Pay via YOUPI UPI'}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <YoupiCheckoutModal
        order={activeOrder}
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </>
  );
}
