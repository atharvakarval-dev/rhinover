"use client"

import * as React from "react"

import {
  Waypoints,
  Handshake,
  Building,
  Contact,
  Users,
  BookCheck,
  LayoutDashboard,
  UsersRound,
  Settings2,
  ListFilter,
} from "lucide-react"

import { NavMain } from "@/components/side-panel/nav-main"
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

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: ROUTES.DASHBOARD.url,
      icon: LayoutDashboard,
    },
    {
      title: "Deals",
      url: ROUTES.DEALS.url,
      icon: Handshake,
      isActive: true,
    },
    {
      title: "Contacts",
      url: ROUTES.CONTACTS.url,
      icon: Contact,
    },
    {
      title: "Companies",
      url: ROUTES.COMPANIES.url,
      icon: Building
    },
    {
      title: "Tasks",
      url: ROUTES.TASKS.url,
      icon: BookCheck,
    },
    {
      title: "Pipelines",
      url: ROUTES.PIPELINES.url,
      icon: Waypoints,
      isActive: true,
    },
    {
      title: "Users",
      url: ROUTES.USERS.url,
      icon: Users,
    },
    {
      title: "Nurture Queue",
      url: ROUTES.NURTURE_QUEUE.url,
      icon: UsersRound,
    },
    {
      title: "Custom properties",
      url: "/settings/properties",
      icon: Settings2,
    },
    {
      title: "Saved views",
      url: "/settings/views",
      icon: ListFilter,
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" variant="floating" {...props}>
      <SidebarHeader>
        <ProductName />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
