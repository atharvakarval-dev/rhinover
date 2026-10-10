"use client"

import * as React from "react"

import Image from 'next/image';
import appIcon from '@/public/logos/app-icon.png';

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function ProductName() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          size="lg"
          className="hover:bg-spruce-700/40 text-white rounded-[2px] transition-colors p-2 group"
        >
          <div className="flex aspect-square size-8 items-center justify-center rounded-[2px] bg-gradient-to-br from-spruce-700 via-spruce-800 to-spruce-900 border border-verdant-400/40 text-white p-1 shadow-[0_0_10px_rgba(171,255,174,0.18)] overflow-hidden">
            <Image
              src={appIcon}
              alt="Rhinover Logo"
              width={26}
              height={26}
              className="object-contain shrink-0 rounded-[2px]"
              priority
            />
          </div>
          <div className="grid flex-1 text-left leading-tight">
            <div className="flex items-center justify-between">
              <span className="truncate font-semibold text-sm text-pure-white tracking-[0.01em]">
                Rhinover
              </span>
              <span className="text-[9px] font-semibold text-verdant-300 uppercase tracking-widest px-1.5 py-0.2 rounded-[2px] bg-verdant-400/10 border border-verdant-400/20 group-data-[collapsible=icon]:hidden">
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
