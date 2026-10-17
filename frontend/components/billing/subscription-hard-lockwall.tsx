'use client';

import React, { useState } from 'react';
import {
  Lock,
  ShieldAlert,
  Zap,
  CheckCircle2,
  Users,
  Workflow,
  Sparkles,
  PhoneCall,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import {
  CurrentSubscriptionResponse,
  createPaymentOrderService,
  CreatePaymentOrderResponse,
} from '@/services/billing/billing-service';
import { YoupiCheckoutModal } from './youpi-checkout-modal';

interface SubscriptionHardLockwallProps {
  subData: CurrentSubscriptionResponse | null;
  onRenewSuccess: () => void;
}

export function SubscriptionHardLockwall({
  subData,
  onRenewSuccess,
}: SubscriptionHardLockwallProps) {
  const [billingCycle, setBillingCycle] = useState<'MONTHLY' | 'YEARLY'>('MONTHLY');
  const [activeOrder, setActiveOrder] = useState<CreatePaymentOrderResponse | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isCreatingOrder, setIsCreatingOrder] = useState<string | null>(null);

  const expiredDateFormatted = subData?.subscription?.endDate
    ? new Date(subData.subscription.endDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'recently';

  const handleInitiateRenew = async (planKey: 'PRO' | 'GROWTH') => {
    try {
      setIsCreatingOrder(planKey);
      const order = await createPaymentOrderService({
        plan: planKey,
        billingCycle,
      });

      setActiveOrder(order);
      setIsCheckoutOpen(true);
    } catch {
      toast.error('Unable to initiate checkout order. Please try again.');
    } finally {
      setIsCreatingOrder(null);
    }
  };

  const handlePaymentSuccess = () => {
    setIsCheckoutOpen(false);
    toast.success('Workspace unlocked! Subscription renewed successfully.');
    onRenewSuccess();
  };

  return (
    <div className="min-h-[85vh] w-full flex items-center justify-center p-4 md:p-8 bg-[#fffcf6]">
      <div className="w-full max-w-4xl bg-white border border-rose-300/80 rounded-lg shadow-xl overflow-hidden">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-rose-900 via-rose-800 to-spruce-950 p-6 md:p-8 text-white relative">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="size-14 rounded-full bg-rose-500/20 border-2 border-rose-400/40 flex items-center justify-center shrink-0">
                <Lock className="size-7 text-rose-300" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/30 text-rose-200 border border-rose-400/40 uppercase tracking-wider mb-1.5">
                  <ShieldAlert className="size-3.5" />
                  Option B • Day 4+ Hard Lockwall Active
                </div>
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
                  Workspace Access Locked
                </h1>
                <p className="text-sm text-rose-100/90 mt-1 max-w-xl">
                  The 3-day grace period for your organization has ended. Access to deals, contacts, leads, pipelines, and telephony is locked until your subscription is renewed via YOUPI UPI.
                </p>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-md p-3.5 text-xs text-rose-100 shrink-0 min-w-[200px]">
              <div className="text-[11px] uppercase tracking-wider text-rose-200 font-semibold mb-1">
                Subscription Status
              </div>
              <div className="flex justify-between py-0.5 border-b border-white/10">
                <span className="text-white/70">Plan:</span>
                <span className="font-semibold text-white">{subData?.subscription?.plan || 'PRO'}</span>
              </div>
              <div className="flex justify-between py-0.5 border-b border-white/10">
                <span className="text-white/70">Expired On:</span>
                <span className="font-semibold text-white">{expiredDateFormatted}</span>
              </div>
              <div className="flex justify-between py-0.5 pt-1">
                <span className="text-white/70">Grace Period:</span>
                <span className="font-bold text-rose-300">Elapsed (Day 4+)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Body */}
        <div className="p-6 md:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-charcoal-100">
            <div>
              <h2 className="text-lg font-semibold text-spruce-900">
                Choose a plan to instantly restore full access
              </h2>
              <p className="text-xs text-spruce-600">
                Instant activation via zero-fee Indian UPI (Google Pay, PhonePe, Paytm, BHIM).
              </p>
            </div>

            {/* Cycle Selector */}
            <div className="inline-flex items-center p-1 bg-[#f5f2e9] rounded-md border border-charcoal-100 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setBillingCycle('MONTHLY')}
                className={`px-3 py-1 text-xs font-semibold rounded transition-all ${
                  billingCycle === 'MONTHLY'
                    ? 'bg-white text-spruce-900 shadow-xs'
                    : 'text-spruce-600 hover:text-spruce-900'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('YEARLY')}
                className={`px-3 py-1 text-xs font-semibold rounded transition-all flex items-center gap-1 ${
                  billingCycle === 'YEARLY'
                    ? 'bg-white text-spruce-900 shadow-xs'
                    : 'text-spruce-600 hover:text-spruce-900'
                }`}
              >
                Yearly
                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded-full">
                  Save 17%
                </span>
              </button>
            </div>
          </div>

          {/* Renewal Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Pro Card */}
            <div className="border-2 border-emerald-500/50 rounded-lg p-5 bg-gradient-to-b from-emerald-50/30 to-transparent flex flex-col justify-between hover:border-emerald-600 transition-all shadow-xs">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    Recommended
                  </span>
                  <div className="text-right">
                    <span className="text-2xl font-bold text-spruce-900">
                      ₹{billingCycle === 'YEARLY' ? '9,999' : '999'}
                    </span>
                    <span className="text-xs text-spruce-500 font-normal">
                      /{billingCycle === 'YEARLY' ? 'year' : 'month'}
                    </span>
                  </div>
                </div>

                <h3 className="text-base font-bold text-spruce-900">Pro Sales Team</h3>
                <p className="text-xs text-spruce-600">
                  Ideal for closing teams needing integrated telephony and WhatsApp outreach.
                </p>

                <ul className="space-y-2 pt-2 text-xs text-spruce-700 border-t border-charcoal-100/70">
                  <li className="flex items-center gap-2">
                    <Users className="size-3.5 text-emerald-600 shrink-0" />
                    <span><strong>5 User Seats</strong> included</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Workflow className="size-3.5 text-emerald-600 shrink-0" />
                    <span><strong>5 Deal Pipelines</strong></span>
                  </li>
                  <li className="flex items-center gap-2">
                    <PhoneCall className="size-3.5 text-emerald-600 shrink-0" />
                    <span>Twilio Telephony & 1-Click Dialing</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <MessageSquare className="size-3.5 text-emerald-600 shrink-0" />
                    <span>WhatsApp 1-Click Messaging</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0" />
                    <span>5,000 Contacts & 1,000 Deals</span>
                  </li>
                </ul>
              </div>

              <Button
                onClick={() => handleInitiateRenew('PRO')}
                disabled={isCreatingOrder === 'PRO'}
                className="mt-5 w-full bg-[#123e34] hover:bg-[#1a5547] text-white font-bold text-xs h-10 rounded shadow-sm flex items-center justify-center gap-1.5"
              >
                <Zap className="size-4 text-emerald-400 fill-emerald-400" />
                {isCreatingOrder === 'PRO' ? 'Creating Order...' : 'Renew Pro via YOUPI UPI'}
              </Button>
            </div>

            {/* Growth Card */}
            <div className="border border-charcoal-200 rounded-lg p-5 bg-white flex flex-col justify-between hover:border-spruce-700/40 transition-all shadow-xs">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-spruce-700 bg-spruce-100 px-2 py-0.5 rounded-full">
                    Power Scale
                  </span>
                  <div className="text-right">
                    <span className="text-2xl font-bold text-spruce-900">
                      ₹{billingCycle === 'YEARLY' ? '24,999' : '2,499'}
                    </span>
                    <span className="text-xs text-spruce-500 font-normal">
                      /{billingCycle === 'YEARLY' ? 'year' : 'month'}
                    </span>
                  </div>
                </div>

                <h3 className="text-base font-bold text-spruce-900">Growth & Business OS</h3>
                <p className="text-xs text-spruce-600">
                  For scaling businesses requiring multi-agent telephony and ERPNext accounting sync.
                </p>

                <ul className="space-y-2 pt-2 text-xs text-spruce-700 border-t border-charcoal-100/70">
                  <li className="flex items-center gap-2">
                    <Users className="size-3.5 text-spruce-700 shrink-0" />
                    <span><strong>Up to 25 Seats</strong> included</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Workflow className="size-3.5 text-spruce-700 shrink-0" />
                    <span><strong>20 Deal Pipelines</strong></span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Sparkles className="size-3.5 text-spruce-700 shrink-0" />
                    <span>Bi-Directional ERPNext Accounting Sync</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="size-3.5 text-spruce-700 shrink-0" />
                    <span>Lead Webhook Ingestion & Automations</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="size-3.5 text-spruce-700 shrink-0" />
                    <span>50,000 Contacts & 10,000 Deals</span>
                  </li>
                </ul>
              </div>

              <Button
                onClick={() => handleInitiateRenew('GROWTH')}
                disabled={isCreatingOrder === 'GROWTH'}
                className="mt-5 w-full bg-spruce-900 hover:bg-spruce-950 text-white font-bold text-xs h-10 rounded shadow-sm flex items-center justify-center gap-1.5"
              >
                <Zap className="size-4 text-emerald-400 fill-emerald-400" />
                {isCreatingOrder === 'GROWTH' ? 'Creating Order...' : 'Renew Growth via YOUPI UPI'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded Checkout Modal */}
      <YoupiCheckoutModal
        order={activeOrder}
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
}
