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
    <div className="flex flex-col gap-2.5 py-1">
      {normalizedSections.map((section, idx) => (
        <SidebarGroup key={section.label} className="p-0">
          {idx > 0 && (
            <div className="hidden group-data-[collapsible=icon]:block w-5 h-px bg-spruce-700/60 mx-auto my-1.5" />
          )}
          {section.label && normalizedSections.length > 1 && (
            <SidebarGroupLabel className="px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-spruce-300/60 select-none group-data-[collapsible=icon]:hidden">
              {section.label}
            </SidebarGroupLabel>
          )}
          <SidebarMenu className="gap-1 px-1.5 group-data-[collapsible=icon]:px-0">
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
                          <span className="font-semibold text-pure-white text-xs">
                            {item.title}
                          </span>
                          {item.badge && (
                            <span className="text-[9px] uppercase font-bold px-1 py-0.2 rounded-[2px] bg-verdant-400/20 text-verdant-300 border border-verdant-400/30">
                              {item.badge}
                            </span>
                          )}
                        </div>
                      ),
                    }}
                    isActive={isActive}
                    asChild
                    className={cn(
                      "group relative rounded-[2px] transition-all duration-150 font-[475] px-3 py-2 text-[13.5px] tracking-[0.01em]",
                      "group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:!size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:mx-auto",
                      isActive
                        ? "bg-spruce-700/80 text-pure-white border border-spruce-500/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] group-data-[collapsible=icon]:border-verdant-400/50 group-data-[collapsible=icon]:shadow-[0_0_10px_rgba(171,255,174,0.25)]"
                        : "text-spruce-200/90 hover:bg-spruce-700/35 hover:text-pure-white hover:translate-x-0.5 group-data-[collapsible=icon]:hover:translate-x-0"
                    )}
                  >
                    <Link
                      href={item.url}
                      onClick={() => {
                        router.push(item.url);
                      }}
                      className="flex items-center gap-3 w-full group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:size-full"
                    >
                      {/* Verdant luminous active indicator on the left edge */}
                      {isActive && (
                        <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-[1px] bg-verdant-300 shadow-[0_0_8px_#abffae] group-data-[collapsible=icon]:hidden" />
                      )}
                      {item.icon && (
                        <item.icon
                          className={cn(
                            "size-4 shrink-0 transition-colors duration-150 group-data-[collapsible=icon]:size-[18px]",
                            isActive
                              ? "text-verdant-300 drop-shadow-[0_0_6px_rgba(171,255,174,0.4)]"
                              : "text-spruce-300/80 group-hover:text-verdant-300"
                          )}
                        />
                      )}
                      <span
                        className={cn(
                          "truncate font-[475] group-data-[collapsible=icon]:hidden",
                          isActive && "text-pure-white font-medium"
                        )}
                      >
                        {item.title}
                      </span>
                      {item.badge && (
                        <span className="ml-auto text-[9.5px] uppercase font-semibold px-1.5 py-0.5 rounded-[2px] bg-verdant-400/10 text-verdant-300 border border-verdant-400/20 group-data-[collapsible=icon]:hidden">
                          {item.badge}
                        </span>
                      )}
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
