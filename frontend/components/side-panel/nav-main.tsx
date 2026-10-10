"use client"

import { type LucideIcon } from "lucide-react"
import { usePathname } from "next/navigation"
import Link from "next/link"

import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

export function NavMain({
  items,
}: {
  items: {
    title: string
    url: string
    icon?: LucideIcon
    isActive?: boolean
    items?: {
      title: string
      url: string
    }[]
  }[]
}) {
  const pathname = usePathname()

  return (
    <SidebarGroup>
      <SidebarMenu className="gap-1 px-1">
        {items.map((item) => {
          const isActive = item.isActive || pathname === item.url || pathname.startsWith(`${item.url}/`);
          return (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton 
                tooltip={item.title}
                isActive={isActive}
                asChild
                className={cn(
                  "rounded-[2px] transition-all duration-150 font-[475] px-3 py-2 text-sm tracking-[0.01em]",
                  isActive
                    ? "bg-spruce-700 text-pure-white border-l-2 border-verdant-300"
                    : "text-spruce-200 hover:bg-spruce-700/50 hover:text-pure-white"
                )}
              >
                <Link href={item.url} className="flex items-center gap-3">
                  {item.icon && (
                    <item.icon className={cn("size-4 shrink-0 transition-colors", isActive ? "text-verdant-300" : "text-spruce-200")} />
                  )}
                  <span className="truncate">{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
