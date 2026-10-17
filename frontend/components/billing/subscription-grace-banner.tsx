'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Zap, ArrowRight, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CurrentSubscriptionResponse } from '@/services/billing/billing-service';
import { ROUTES } from '@/constants/routes';

interface SubscriptionGraceBannerProps {
  subData: CurrentSubscriptionResponse | null;
  onRenewClick: () => void;
}

export function SubscriptionGraceBanner({
  subData,
  onRenewClick,
}: SubscriptionGraceBannerProps) {
  const router = useRouter();

  if (!subData || !subData.isGracePeriod) {
    return null;
  }

  const daysLeft = subData.graceDaysRemaining ?? 1;
  const expiredDateFormatted = subData.subscription?.endDate
    ? new Date(subData.subscription.endDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'recently';

  return (
    <div className="sticky top-0 z-50 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white shadow-md border-b border-amber-600/50">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs md:text-sm">
        <div className="flex items-center gap-2.5">
          <div className="p-1 bg-white/20 rounded-full animate-pulse shrink-0">
            <AlertTriangle className="size-4 text-amber-100" />
          </div>
          <div className="leading-tight">
            <span className="font-bold tracking-wide uppercase text-[11px] bg-black/20 px-2 py-0.5 rounded mr-2 inline-block">
              Option B • 3-Day Grace Period
            </span>
            <span>
              Your subscription expired on <strong>{expiredDateFormatted}</strong>. You have{' '}
              <strong className="underline decoration-white decoration-2 font-bold text-yellow-100">
                {daysLeft} day{daysLeft === 1 ? '' : 's'} remaining
              </strong>{' '}
              before your workspace enters Hard Lockout on Day 4.
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <Button
            size="sm"
            onClick={onRenewClick}
            className="bg-white text-amber-900 hover:bg-amber-50 font-bold text-xs h-8 px-3.5 shadow-sm rounded flex items-center gap-1.5 transition-transform hover:scale-[1.02]"
          >
            <Zap className="size-3.5 text-amber-600 fill-amber-500" />
            Renew Now (YOUPI UPI)
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={() => router.push(ROUTES.SETTINGS_BILLING.url)}
            className="text-white hover:bg-white/15 text-xs h-8 px-2.5 rounded font-medium"
          >
            Manage
          </Button>
        </div>
      </div>
    </div>
  );
}
