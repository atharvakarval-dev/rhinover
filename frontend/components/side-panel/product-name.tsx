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
                <span className="text-[10px] text-verdant-300 font-medium">Enterprise CRM</span>
              </div>
            ),
          }}
          className="hover:bg-spruce-700/40 text-white rounded-[2px] transition-colors p-2 group group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:!size-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:overflow-visible cursor-pointer"
        >
          <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-[3px] bg-gradient-to-br from-spruce-700 via-spruce-800 to-spruce-900 border border-verdant-400/50 text-white p-1 shadow-xs group-hover:border-verdant-300 transition-all">
            <Image
              src={appIcon}
              alt="Rhinover Logo"
              width={20}
              height={20}
              className="size-5 object-contain shrink-0 rounded-[1px]"
              priority
            />
          </div>
          <div className="grid flex-1 text-left leading-tight group-data-[collapsible=icon]:hidden">
            <div className="flex items-center justify-between">
              <span className="truncate font-semibold text-sm text-pure-white tracking-[0.01em]">
                Rhinover
              </span>
              <span className="text-[9px] font-semibold text-verdant-300 uppercase tracking-widest px-1.5 py-0.2 rounded-[2px] bg-verdant-400/10 border border-verdant-400/20">
                Live
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="size-1.5 rounded-full bg-verdant-300 shadow-[0_0_6px_#abffae] animate-pulse" />
              <span className="truncate text-[10.5px] text-spruce-200/80 tracking-wide font-[475]">
                Enterprise CRM
              </span>
            </div>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
