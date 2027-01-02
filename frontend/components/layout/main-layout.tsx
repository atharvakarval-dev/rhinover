'use client';
import { ReactNode, useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { useRoleAccess, customCanOpen } from "@/hooks/http-api/roles/useWorkspaceRoles";
import Link from "next/link";
import { AppSidebar } from "@/components/side-panel/app-sidebar";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useMainLayout } from '@/hooks/components/common/useMainLayout';
import { useCurrentUserDetailsApi } from '@/hooks/http-api/users/useCurrentUserDetailsFetchApi';
import {
  getCurrentSubscriptionService,
  createPaymentOrderService,
  CurrentSubscriptionResponse,
  CreatePaymentOrderResponse,
} from '@/services/billing/billing-service';

import { BreadcrumbUrl } from '../common/bread-crumb-url';
import { CommandPalette } from '../common/command-palette';
import { CurrentUserSetupForm } from '../forms/current-user-setup-form';
import { OrganizationSwitcher } from '../common/organization-switcher';
import { EnrichmentQueuePopover } from '@/components/enrichment/enrichment-queue-popover';
import { TelephonyProvider } from '@/context/telephony-context';
import { GlobalDialer } from '@/components/telephony/global-dialer';
import { SubscriptionGraceBanner } from '@/components/billing/subscription-grace-banner';
import { SubscriptionHardLockwall } from '@/components/billing/subscription-hard-lockwall';
import { YoupiCheckoutModal } from '@/components/billing/youpi-checkout-modal';
import { PostRegistrationPlanModal } from '@/components/billing/post-registration-plan-modal';
import { toast } from 'sonner';
import { ROUTES } from '@/constants/routes';

interface IProps {
  children: ReactNode;
}

export default function Page({ children }: IProps) {
  const { isLoading } = useMainLayout();
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const role = useRoleAccess();
  const restricted = role.data?.isCustom === true;
  const routeAllowed = !restricted || customCanOpen(pathname, role.data?.access ?? null);
  const showSearch = !restricted || (role.data?.access && role.data.access.records !== "none" && role.data.access.activities !== "none" && role.data.access.catalog !== "none");
  const { data: userData } = useCurrentUserDetailsApi();

  const [activeRenewOrder, setActiveRenewOrder] = useState<CreatePaymentOrderResponse | null>(null);
  const [isRenewModalOpen, setIsRenewModalOpen] = useState(false);

  const activeOrg = userData?.organizations?.[0];
  const activeOrgId = activeOrg?.id;

  const { data: subData = null } = useQuery<CurrentSubscriptionResponse | null>({
    queryKey: ['billing-subscription', activeOrgId],
    queryFn: async () => {
      try {
        return await getCurrentSubscriptionService();
      } catch {
        return null;
      }
    },
    enabled: !isLoading,
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
    refetchOnWindowFocus: false,
    retry: false,
  });

  const refreshSubscription = () => {
    void queryClient.invalidateQueries({ queryKey: ['billing-subscription', activeOrgId] });
  };

  // Post-registration enforcement: if user has registered an org but has not chosen a plan yet, redirect to /select-plan
  useEffect(() => {
    if (!activeOrgId || !subData) return;

    const planKey = `rhinover_plan_selected_org_${activeOrgId}`;
    const hasSelected = localStorage.getItem(planKey);

    // If user already has a subscription or made a choice, mark as selected and allow normal navigation
    if (hasSelected || subData.subscription) {
      if (!hasSelected && subData.subscription) {
        localStorage.setItem(planKey, subData.subscription.plan || 'FREE');
      }
      return;
    }

    // If new user hasn't chosen and is on a regular CRM page, redirect to select-plan
    if (
      pathname !== ROUTES.SELECT_PLAN.url &&
      !pathname?.startsWith('/settings/billing')
    ) {
      router.replace(ROUTES.SELECT_PLAN.url);
    }
  }, [activeOrgId, subData, pathname, router]);

  const handleRenewFromBanner = async () => {
    try {
      const targetPlan = subData?.subscription?.plan === 'GROWTH' ? 'GROWTH' : 'PRO';
      const order = await createPaymentOrderService({
        plan: targetPlan,
        billingCycle: subData?.subscription?.billingCycle === 'YEARLY' ? 'YEARLY' : 'MONTHLY',
      });
      setActiveRenewOrder(order);
      setIsRenewModalOpen(true);
    } catch {
      toast.error('Unable to initiate renewal order. Please try again.');
    }
  };

  const handleRenewSuccess = () => {
    setIsRenewModalOpen(false);
    toast.success('Subscription renewed! Workspace limits restored.');
    refreshSubscription();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-[#fffcf6] flex items-center justify-center">
        <div className="size-6 border-2 border-[#0b363b] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <TelephonyProvider>
      <SidebarProvider className="bg-[#fffcf6] min-h-screen" defaultOpen={true}>
        <AppSidebar />
        <SidebarInset className="bg-[#fffcf6] h-screen overflow-hidden flex flex-col">
          {/* Option B: 3-Day Grace Period Persistent Warning Banner */}
          <SubscriptionGraceBanner
            subData={subData}
            onRenewClick={handleRenewFromBanner}
          />

          <header className="flex h-13 shrink-0 items-center justify-between border-b border-charcoal-100 bg-pure-white px-5 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-[width,height] ease-linear">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="size-8 rounded-[4px] border border-charcoal-100/80 bg-pure-white hover:bg-spruce-900/5 hover:border-spruce-700/30 text-spruce-700 hover:text-spruce-900 transition-all flex items-center justify-center cursor-pointer shadow-xs" />
              <Separator
                orientation="vertical"
                className="h-4 w-px bg-charcoal-100 mx-0.5"
              />
              <BreadcrumbUrl />
            </div>
            <div className="flex items-center gap-2.5">
              {!restricted && <EnrichmentQueuePopover />}
              <OrganizationSwitcher />
              {showSearch && <CommandPalette />}
            </div>
          </header>

          <main className="flex-1 overflow-auto p-6 bg-[#fffcf6]">
            {/* Option B: Day 4+ Hard Lockwall replaces children entirely if hard locked */}
            {subData?.isHardLocked ? (
              <SubscriptionHardLockwall
                subData={subData}
                onRenewSuccess={refreshSubscription}
              />
            ) : (
              routeAllowed ? children : (
                <div className="mx-auto max-w-xl rounded-xl border bg-white p-8 text-center">
                  <h1 className="text-lg font-semibold">This area is not included in your role</h1>
                  <p className="text-sm text-spruce-600 mt-2">Ask a workspace admin if you need additional access.</p>
                  <Link className="inline-block mt-4 text-sm text-spruce-900 underline" href={["/leads","/tasks","/products","/dashboard"].find(path=>customCanOpen(path,role.data?.access??null))??"/settings/roles"}>Go to your workspace</Link>
                </div>
              )
            )}
            {!restricted && <CurrentUserSetupForm />}
            {!restricted && <PostRegistrationPlanModal />}
          </main>
        </SidebarInset>
        {!restricted && <GlobalDialer />}

        {/* Modal for renewal triggered from banner */}
        <YoupiCheckoutModal
          order={activeRenewOrder}
          isOpen={isRenewModalOpen}
          onClose={() => setIsRenewModalOpen(false)}
          onPaymentSuccess={handleRenewSuccess}
        />
      </SidebarProvider>
    </TelephonyProvider>
  );
}
