"use client"

import * as React from "react"

import Image from 'next/image';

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
          className="hover:bg-spruce-700/50 text-white rounded-[2px] transition-colors p-2"
        >
          <div className="flex aspect-square size-8 items-center justify-center rounded-[2px] bg-spruce-700 border border-spruce-500/30 text-white p-1">
            <Image src={'/logo-4.png'} alt="Rhinover Logo" width={28} height={28} className="object-contain shrink-0" />
          </div>
          <div className="grid flex-1 text-left leading-tight">
            <span className="truncate font-[475] text-base text-pure-white tracking-[0.02em]">
              Rhinover
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="size-1.5 rounded-[2px] bg-verdant-300 animate-pulse" />
              <span className="truncate text-[11px] text-spruce-200 tracking-[0.01em] font-[475]">
                Operational
              </span>
            </div>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
