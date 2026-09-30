"use client"

import * as React from "react"

import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

import Image from 'next/image';

export function ProductName() {

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          size="lg"
          className="data-[state=open]:bg-primary data-[state=open]:text-primary-foreground"
        >
          <div className="flex aspect-square size-8 items-center justify-center text-primary-foreground">
            <Image src={'/logo-4.png'} alt="Rhinover Logo" width={32} height={32} className="object-contain shrink-0" />
          </div>
          <div className="grid flex-1 text-left text-base leading-tight">
            <span className="truncate font-medium">Rhinover</span>
            {/* <span className="truncate text-xs">{activeTeam.plan}</span> */}
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
