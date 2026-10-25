"use client"

import * as React from "react"
import { useRouter } from "next/navigation"

import Image from 'next/image';
import appIcon from '@/public/logos/app-icon.png';

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function ProductName() {
  const router = useRouter()

  return (
    <SidebarMenu>
      <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
        <SidebarMenuButton
          size="lg"
          onClick={() => router.push('/dashboard')}
          tooltip={{
            children: (
              <div className="flex flex-col gap-0.5 py-0.5">
                <span className="font-semibold text-pure-white text-xs">Rhinover</span>
                <span className="text-[10px] text-emerald-400 font-medium">Enterprise CRM</span>
              </div>
            ),
          }}
          className="hover:bg-white/[0.05] text-white rounded-lg transition-colors px-2 py-1.5 group group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:!size-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:mx-auto cursor-pointer"
        >
          <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.07] border border-white/[0.1] text-white p-1.5 shadow-2xs group-hover:border-emerald-400/40 transition-all">
            <Image
              src={appIcon}
              alt="Rhinover Logo"
              width={20}
              height={20}
              className="size-5 object-contain shrink-0"
              priority
            />
          </div>
          <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
            <span className="truncate font-semibold text-[13.5px] text-white tracking-tight">
              Rhinover
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              <span className="truncate text-[11px] text-white/50 tracking-normal font-normal">
                Enterprise CRM
              </span>
            </div>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
