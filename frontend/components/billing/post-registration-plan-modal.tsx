'use client';

import { useEffect } from 'react';
import { useCurrentUserDetailsApi } from '@/hooks/http-api/users/useCurrentUserDetailsFetchApi';
import { getCurrentSubscriptionService } from '@/services/billing/billing-service';

/**
 * PostRegistrationPlanModal:
 * Ensures a new organization selects a plan via the dedicated /select-plan page
 * instead of popping up an intrusive in-app dialog.
 */
export function PostRegistrationPlanModal() {
  const { data: userData, isLoading: isUserLoading } = useCurrentUserDetailsApi();
  const activeOrgId = userData?.organizations?.[0]?.id;

  useEffect(() => {
    if (isUserLoading || !activeOrgId) return;

    const checkPlanStatus = async () => {
      try {
        const sub = await getCurrentSubscriptionService();

        // If the org is on a paid plan (PRO or GROWTH) and active, do not redirect
        if (
          (sub.subscription?.plan === 'PRO' || sub.subscription?.plan === 'GROWTH') &&
          sub.subscription?.status === 'ACTIVE'
        ) {
          return;
        }

        // Check if user has already explicitly chosen their plan for this organization
        const onboardingKey = `rhinover_plan_selected_org_${activeOrgId}`;
        const hasSelected = localStorage.getItem(onboardingKey);

        if (!hasSelected) {
          if (
            typeof window !== 'undefined' &&
            !window.location.pathname.includes('/select-plan') &&
            !window.location.pathname.includes('/onboarding') &&
            !window.location.pathname.includes('/login') &&
            !window.location.pathname.includes('/register')
          ) {
            window.location.href = '/select-plan';
          }
        }
      } catch {
        // fail gracefully
      }
    };

    checkPlanStatus();
  }, [activeOrgId, isUserLoading]);

  return null;
}
