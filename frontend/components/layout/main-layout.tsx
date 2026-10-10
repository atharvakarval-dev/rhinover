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
    <SidebarProvider className="bg-[#fffcf6] min-h-screen" defaultOpen={true}>
      <AppSidebar className="border-r border-[#032125]/20 bg-[#032125]" />
      <SidebarInset className="bg-[#fffcf6] h-screen overflow-hidden flex flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#ebebeb] bg-[#fffcf6]/90 px-6 backdrop-blur-xs transition-[width,height] ease-linear">
          <div className="flex items-center gap-3">
            <SidebarTrigger className="-ml-1 rounded-full p-1.5 text-[#354d51] hover:bg-[#032125]/5 hover:text-[#032125] transition-colors" />
            <Separator
              orientation="vertical"
              className="mr-2 h-4 bg-[#ebebeb]"
            />
            <BreadcrumbUrl />
          </div>
          <div className="flex items-center gap-3">
            <CommandPalette />
          </div>
        </header>
        <main className="flex-1 overflow-auto p-6 bg-[#fffcf6]">
          {children}
          <CurrentUserSetupForm />
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
