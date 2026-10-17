'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  ShieldCheck,
  Zap,
  Receipt,
  ArrowRight,
  LayoutDashboard,
} from 'lucide-react';
import { toast } from 'sonner';
import { useCurrentUserDetailsApi } from '@/hooks/http-api/users/useCurrentUserDetailsFetchApi';
import {
  createPaymentOrderService,
  selectFreePlanService,
  CreatePaymentOrderResponse,
} from '@/services/billing/billing-service';
import {
  PricingCard,
  BGComponent1,
  BGComponent2,
  BGComponent3,
} from '@/components/ui/squishy-pricing';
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

  // Immediate exit to CRM Dashboard / Deals
  const handleExitToCrm = () => {
    if (activeOrgId) {
      localStorage.setItem(`rhinover_plan_selected_org_${activeOrgId}`, 'SKIPPED');
    }
    router.push(ROUTES.DEALS.url);
  };

  // Handle Free Starter selection
  const handleSelectFree = async () => {
    try {
      setIsActivatingFree(true);
      await selectFreePlanService();

      if (activeOrgId) {
        localStorage.setItem(`rhinover_plan_selected_org_${activeOrgId}`, 'FREE');
      }

      toast.success('Started on Free Starter tier! Welcome to Rhinover CRM.');
      router.push(ROUTES.DEALS.url);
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
      router.push(ROUTES.DEALS.url);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#fffcf6] text-spruce-950 flex flex-col justify-between selection:bg-emerald-500 selection:text-white">
      {/* Top Navbar Connected to Rhinover Branding */}
      <header className="border-b border-charcoal-100 bg-white/95 backdrop-blur-md px-6 py-3.5 sticky top-0 z-30 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Logo & Product Title */}
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-[3px] bg-[#0b363b] border border-[#a1c2c6]/20 flex items-center justify-center p-1.5 shadow-xs">
              <Image
                src="/logos/app-icon.png"
                alt="Rhinover Logo"
                width={22}
                height={22}
                className="object-contain"
                priority
              />
            </div>
            <div className="flex flex-col leading-tight">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-base text-spruce-900 tracking-tight">
                  Rhinover
                </span>
                <span className="text-[10px] font-semibold text-emerald-800 uppercase tracking-widest px-2 py-0.5 rounded-[2px] bg-emerald-100 border border-emerald-300">
                  Workspace Setup
                </span>
              </div>
              <span className="text-[11px] text-spruce-500 font-medium">Enterprise CRM</span>
            </div>
          </div>

          {/* Right Header: Exit Button + Status Badges */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleExitToCrm}
              className="px-3.5 py-1.5 rounded-lg border border-charcoal-200 bg-white hover:bg-[#f5f2e9] text-spruce-900 text-xs font-bold transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer active:scale-95"
            >
              <LayoutDashboard className="size-3.5 text-emerald-700" />
              <span>Go to CRM Dashboard</span>
              <ArrowRight className="size-3.5 text-spruce-500" />
            </button>

            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-[#f5f2e9] border border-charcoal-200">
              <span className="size-1.5 rounded-[2px] bg-[#10b981] animate-pulse" />
              <span className="text-[11px] font-medium text-spruce-700">All systems online</span>
            </div>

            <div className="hidden lg:flex items-center gap-2 text-xs text-spruce-600">
              <span className="font-semibold text-spruce-900 bg-white border border-charcoal-200 px-2.5 py-1 rounded-md shadow-2xs">
                {userData?.email || 'Active User'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8 md:py-12 space-y-8">
        {/* Progress & Headline */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs">
            <Sparkles className="size-3 text-emerald-600" />
            Step 2 of 2: Select Your Workspace Subscription Plan
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-spruce-900">
            Choose the Perfect Plan for Your Team
          </h1>
          <p className="text-sm text-spruce-600">
            Activate your workspace for <strong className="text-spruce-900">{activeOrg?.name || 'your organisation'}</strong>. All paid plans include instant zero-fee Indian UPI checkout.
          </p>

          {/* Quick Exit Link for convenience */}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleExitToCrm}
              className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold underline underline-offset-4 cursor-pointer"
            >
              Not ready to choose now? Skip setup and explore CRM Dashboard →
            </button>
          </div>

          {/* Billing Cycle Switcher */}
          <div className="pt-2 flex items-center justify-center">
            <div className="inline-flex items-center p-1 bg-[#eae6db] rounded-full border border-charcoal-200 shadow-2xs">
              <button
                type="button"
                onClick={() => setBillingCycle('MONTHLY')}
                className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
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
                className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
                  billingCycle === 'YEARLY'
                    ? 'bg-white text-spruce-900 shadow-xs'
                    : 'text-spruce-600 hover:text-spruce-900'
                }`}
              >
                <span>Annual Billing</span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-300">
                  Save ~17% • 2 Mo Free
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Squishy Pricing Cards Section (Rhinover Enterprise Theme) */}
        <div className="flex flex-wrap justify-center items-center gap-6 pt-2">
          {/* Card 1: Free Starter */}
          <PricingCard
            label="Starter Tier"
            monthlyPrice="₹0"
            priceUnit="Forever"
            description="For solo founders & small teams test-driving Rhinover CRM."
            features={[
              '1 User Seat included',
              '1 Sales Pipeline',
              '200 Contacts & 50 Deals',
              'Kanban Deals & Task Timeline',
            ]}
            cta={isActivatingFree ? 'Activating...' : 'Continue with Free'}
            textColor="text-spruce-900"
            background="bg-white border-2 border-charcoal-200 shadow-sm"
            BGComponent={BGComponent1}
            onCtaClick={handleSelectFree}
            isLoading={isActivatingFree}
          />

          {/* Card 2: Pro Sales Team (Most Popular) */}
          <PricingCard
            label="Pro Sales Team"
            popularBadge="Most Popular • 5 Seats"
            monthlyPrice={billingCycle === 'YEARLY' ? '₹9,999' : '₹999'}
            priceUnit={billingCycle === 'YEARLY' ? 'Year (2 Mo Free)' : 'Month'}
            description="High-velocity closing team with Twilio softphone dialing & WhatsApp messaging."
            features={[
              'Up to 5 User Seats included',
              '5 Sales Pipelines',
              'Twilio 1-Click Dialing & Call Logs',
              'WhatsApp 1-Click Messaging',
              'Nurture Queue auto-cadences',
            ]}
            cta={isCreatingOrder === 'PRO' ? 'Creating Order...' : 'Upgrade to Pro — Instant UPI'}
            textColor="text-white"
            background="bg-gradient-to-br from-[#123e34] via-[#0e3029] to-[#071f19] border-2 border-emerald-400 shadow-xl"
            ctaClassName="w-full rounded-xl bg-emerald-500 hover:bg-emerald-400 py-3 text-center text-xs font-black uppercase tracking-wider text-spruce-950 shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-60"
            BGComponent={BGComponent2}
            onCtaClick={() => handleSelectPaid('PRO')}
            isLoading={isCreatingOrder === 'PRO'}
          />

          {/* Card 3: Growth & Business OS */}
          <PricingCard
            label="Growth Business OS"
            monthlyPrice={billingCycle === 'YEARLY' ? '₹24,999' : '₹2,499'}
            priceUnit={billingCycle === 'YEARLY' ? 'Year (2 Mo Free)' : 'Month'}
            description="Multi-department operations with ERPNext accounting & website lead capture."
            features={[
              'Up to 25 User Seats included',
              'Unlimited Sales Pipelines',
              'ERPNext Invoicing & Quotations Sync',
              'Rhinover MagnetSDK Lead Capture',
              'Dedicated 24/7 Priority SLA',
            ]}
            cta={isCreatingOrder === 'GROWTH' ? 'Creating Order...' : 'Upgrade to Growth — Instant UPI'}
            textColor="text-white"
            background="bg-gradient-to-br from-[#0c2a23] via-[#08201a] to-[#04120f] border border-charcoal-300 shadow-lg"
            ctaClassName="w-full rounded-xl bg-[#123e34] hover:bg-[#1a5547] border border-emerald-600/40 py-3 text-center text-xs font-extrabold uppercase tracking-wider text-white shadow-md transition-all active:scale-95 cursor-pointer disabled:opacity-60"
            BGComponent={BGComponent3}
            onCtaClick={() => handleSelectPaid('GROWTH')}
            isLoading={isCreatingOrder === 'GROWTH'}
          />
        </div>

        {/* Trust Badges Bar */}
        <div className="max-w-4xl mx-auto p-4 bg-white rounded-xl border border-charcoal-100 shadow-2xs flex flex-wrap items-center justify-around gap-4 text-xs text-spruce-700">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-emerald-700" />
            <span>Sovereign NPCI UPI Rails (0% Gateway Fee)</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="size-4 text-emerald-700" />
            <span>Instant Bank-to-Bank Realtime Credit</span>
          </div>
          <div className="flex items-center gap-2">
            <Receipt className="size-4 text-emerald-700" />
            <span>Official GST Compliant Receipts</span>
          </div>
        </div>
      </main>

      {/* Footer with Exit Button */}
      <footer className="border-t border-charcoal-100 bg-white py-4 px-6 text-center text-xs text-spruce-500 flex flex-col sm:flex-row items-center justify-between max-w-7xl mx-auto w-full gap-2">
        <span>Rhinover CRM • Powered by Sovereign Indian Payment Gateway • VPA: atharva.shashikant.karval@okicici</span>
        <button
          type="button"
          onClick={handleExitToCrm}
          className="text-emerald-700 hover:text-emerald-800 font-semibold cursor-pointer"
        >
          Skip and Enter CRM →
        </button>
      </footer>

      {/* Single YOUPI Checkout Modal */}
      <YoupiCheckoutModal
        order={activeOrder}
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
}
