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
        title: "Companies",
        url: ROUTES.COMPANIES.url,
        icon: Building2,
      },
      {
        title: "Contacts",
        url: ROUTES.CONTACTS.url,
        icon: Contact2,
      },
    ],
  },
  {
    label: "Execution",
    items: [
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
    ],
  },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" variant="floating" {...props}>
      <SidebarHeader>
        <ProductName />
      </SidebarHeader>
      <SidebarContent>
        <NavMain sections={navSections} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
