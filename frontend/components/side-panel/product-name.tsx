"use client"

import * as React from "react"
import Link from "next/link"
import Image from "next/image"

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function ProductName() {
  return (
    <SidebarMenu>
      <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
        <SidebarMenuButton
          asChild
          size="lg"
          tooltip="Rhinover"
          className="hover:bg-white/[0.04] text-white rounded-lg transition-all px-2.5 py-1.5 group group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:!size-9 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:mx-auto cursor-pointer"
        >
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <Image
              src="/logos/logo-3.png"
              alt="Rhinover"
              width={48}
              height={26}
              className="h-7 w-auto object-contain brightness-0 invert transition-transform duration-200 group-hover:scale-105 shrink-0 group-data-[collapsible=icon]:max-w-[28px] group-data-[collapsible=icon]:h-auto"
              priority
            />
            <span className="text-[19px] font-semibold tracking-tight text-white group-hover:text-[#abffae] transition-colors truncate group-data-[collapsible=icon]:hidden">
              Rhinover
            </span>
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
