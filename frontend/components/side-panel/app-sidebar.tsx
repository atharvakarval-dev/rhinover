"use client"

import * as React from "react"

import {
  BarChart3,
  CircleDollarSign,
  Workflow,
  Building2,
  Contact2,
  ListTodo,
  Sparkles,
  UserCog,
  UserCheck,
  PhoneCall,
  Package,
  Bot,
  Cpu,
  ShieldCheck,
} from "lucide-react"

import { NavMain, type NavSection } from "@/components/side-panel/nav-main"
import { NavUser } from "@/components/side-panel/nav-user"
import { ProductName } from "@/components/side-panel/product-name"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { ROUTES } from "@/constants/routes"

const navSections: NavSection[] = [
  {
    label: "Overview",
    items: [
      {
        title: "Dashboard",
        url: ROUTES.DASHBOARD.url,
        icon: BarChart3,
      },
      {
        title: "Deals",
        url: ROUTES.DEALS.url,
        icon: CircleDollarSign,
      },
      {
        title: "Pipelines",
        url: ROUTES.PIPELINES.url,
        icon: Workflow,
      },
    ],
  },
  {
    label: "CRM Records",
    items: [
      {
        title: "Leads",
        url: ROUTES.LEADS.url,
        icon: UserCheck,
      },
      {
        title: "Companies",
        url: ROUTES.COMPANIES.url,
        icon: Building2,
      },
      {
        title: "Contacts",
        url: ROUTES.CONTACTS.url,
        icon: Contact2,
      },
      {
        title: "Call Logs",
        url: ROUTES.CALL_LOGS.url,
        icon: PhoneCall,
      },
      {
        title: "Products",
        url: ROUTES.PRODUCTS.url,
        icon: Package,
      },
    ],
  },
  {
    label: "Execution",
    items: [
      {
        title: "Barney",
        url: ROUTES.BARNEY.url,
        icon: Bot,
      },
      {
        title: "Agent Studio",
        url: ROUTES.AGENT_BUILDER.url,
        icon: Cpu,
        badge: "AI",
      },
      {
        title: "Tasks",
        url: ROUTES.TASKS.url,
        icon: ListTodo,
      },
      {
        title: "Nurture Queue",
        url: ROUTES.NURTURE_QUEUE.url,
        icon: Sparkles,
        badge: "Auto",
      },
      {
        title: "Users",
        url: ROUTES.USERS.url,
        icon: UserCog,
      },
      {
        title: "Admin Console",
        url: ROUTES.ADMIN.url,
        icon: ShieldCheck,
        badge: "Admin",
      },
    ],
  },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" variant="sidebar" {...props}>
      <SidebarHeader className="h-13 shrink-0 flex flex-col justify-center border-b border-spruce-700/40 px-2 py-0 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-spruce-700/30">
        <ProductName />
      </SidebarHeader>
      <SidebarContent className="py-2">
        <NavMain sections={navSections} />
      </SidebarContent>
      <SidebarFooter className="border-t border-spruce-700/40 pt-2 group-data-[collapsible=icon]:border-spruce-700/30">
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
