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

  if(isLoading) {return null;}

  return (
    <SidebarProvider className='bg-foreground/5' defaultOpen={false} >
      <AppSidebar />
      <SidebarInset className='bg-transparent h-screen overflow-hidden'>
        <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <div className="flex items-center gap-2 px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator
              orientation="vertical"
              className="mr-2 data-[orientation=vertical]:h-4"
            />
            <BreadcrumbUrl />
            <CommandPalette />
          </div>
        </header>
        <div className="h-full overflow-auto gap-4 p-4 pt-0">
          {children}
          <CurrentUserSetupForm />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
