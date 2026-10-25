"use client"

import { type LucideIcon } from "lucide-react"
import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

export interface NavItem {
  title: string
  url: string
  icon?: LucideIcon
  badge?: string | null
  isActive?: boolean
}

export interface NavSection {
  label: string
  items: NavItem[]
}

interface NavMainProps {
  sections?: NavSection[]
  items?: NavItem[]
}

export function NavMain({ sections, items }: NavMainProps) {
  const pathname = usePathname()
  const router = useRouter()

  // Normalize into sections if flat items are provided
  const normalizedSections: NavSection[] = sections || [
    { label: "Navigation", items: items || [] },
  ]

  return (
    <div className="flex flex-col gap-1.5 py-1">
      {normalizedSections.map((section, idx) => (
        <SidebarGroup key={section.label} className="p-0">
          {idx > 0 && (
            <div className="hidden group-data-[collapsible=icon]:block w-5 h-px bg-white/10 mx-auto my-1.5" />
          )}
          {section.label && normalizedSections.length > 1 && (
            <SidebarGroupLabel className="px-3 pt-3 pb-1 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-white/40 select-none group-data-[collapsible=icon]:hidden">
              {section.label}
            </SidebarGroupLabel>
          )}
          <SidebarMenu className="gap-0.5 px-2 group-data-[collapsible=icon]:px-0">
            {section.items.map((item) => {
              const isActive =
                item.isActive ||
                pathname === item.url ||
                pathname.startsWith(`${item.url}/`)

              return (
                <SidebarMenuItem
                  key={item.title}
                  className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center"
                >
                  <SidebarMenuButton
                    tooltip={{
                      children: (
                        <div className="flex items-center gap-1.5 py-0.5">
                          <span className="font-medium text-white text-xs">
                            {item.title}
                          </span>
                        </div>
                      ),
                    }}
                    isActive={isActive}
                    asChild
                    className={cn(
                      "group relative rounded-md transition-colors duration-150 px-2.5 py-2 text-[13px] font-normal",
                      "group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:mx-auto",
                      isActive
                        ? "bg-white/[0.08] text-white font-medium border border-white/[0.06] shadow-2xs group-data-[collapsible=icon]:bg-white/[0.1]"
                        : "text-white/70 hover:bg-white/[0.05] hover:text-white"
                    )}
                  >
                    <Link
                      href={item.url}
                      onClick={() => {
                        router.push(item.url);
                      }}
                      className="flex items-center gap-2.5 w-full group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:size-full"
                    >
                      {item.icon && (
                        <item.icon
                          className={cn(
                            "size-4 shrink-0 transition-colors duration-150 group-data-[collapsible=icon]:size-[18px]",
                            isActive
                              ? "text-emerald-400"
                              : "text-white/50 group-hover:text-white/90"
                          )}
                        />
                      )}
                      <span
                        className={cn(
                          "truncate group-data-[collapsible=icon]:hidden",
                          isActive ? "text-white font-medium" : "text-white/80"
                        )}
                      >
                        {item.title}
                      </span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarGroup>
      ))}
    </div>
  )
}
