'use client';
import { ReactNode } from 'react';

import { AppSidebar } from "@/components/side-panel/app-sidebar";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useMainLayout } from '@/hooks/components/common/useMainLayout';

import { BreadcrumbUrl } from '../common/bread-crumb-url';
import { CommandPalette } from '../common/command-palette';
import { CurrentUserSetupForm } from '../forms/current-user-setup-form';
import { OrganizationSwitcher } from '../common/organization-switcher';
import { TelephonyProvider } from '@/context/telephony-context';
import { GlobalDialer } from '@/components/telephony/global-dialer';
import { PostRegistrationPlanModal } from '@/components/billing/post-registration-plan-modal';

interface IProps {
  children: ReactNode;
}

export default function Page({ children }: IProps) {
  const { isLoading } = useMainLayout();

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
            <OrganizationSwitcher />
            <CommandPalette />
          </div>
        </header>
        <main className="flex-1 overflow-auto p-6 bg-[#fffcf6]">
          {children}
          <CurrentUserSetupForm />
          <PostRegistrationPlanModal />
        </main>
      </SidebarInset>
      <GlobalDialer />
    </SidebarProvider>
  </TelephonyProvider>
  );
}
