"use client"

import { useRoleAccess, customCanOpen } from "@/hooks/http-api/roles/useWorkspaceRoles";
import { NotificationCentre } from "@/components/common/notification-centre";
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
  FileText,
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
      },
      {
        title: "Tasks",
        url: ROUTES.TASKS.url,
        icon: ListTodo,
      },
      {
        title: "Forms",
        url: ROUTES.FORMS.url,
        icon: FileText,
      },
      {
        title: "Nurture Queue",
        url: ROUTES.NURTURE_QUEUE.url,
        icon: Sparkles,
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
      },
    ],
  },
]

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const access = useRoleAccess();
  const [canAccessAdmin, setCanAccessAdmin] = React.useState(false)

  React.useEffect(() => {
    let isCurrent = true

    import("@/services/admin/admin-service").then(({ checkAdminAccessService }) =>
      checkAdminAccessService()
        .then(({ canAccessAdmin: allowed }) => {
          if (isCurrent) setCanAccessAdmin(allowed)
        })
        .catch(() => {
          if (isCurrent) setCanAccessAdmin(false)
        }),
    )

    return () => {
      isCurrent = false
    }
  }, [])

  const baseSections = canAccessAdmin
    ? navSections
    : navSections
        .map((section) => ({
          ...section,
          items: section.items.filter((item) => item.url !== ROUTES.ADMIN.url),
        }))
        .filter((section) => section.items.length > 0)

  const visibleSections = baseSections.map(section=>({
    ...section,
    items: access.data?.isCustom ? section.items.filter(item=>customCanOpen(item.url, access.data?.access ?? null)) : section.items,
  })).filter(section=>section.items.length > 0);
  if (access.data?.canManageRoles || access.data?.isCustom) visibleSections.push({
    label: "Workspace", items: [{ title: access.data.isCustom ? "My access" : "Roles & access", url: "/settings/roles", icon: ShieldCheck }],
  });

  return (
    <Sidebar collapsible="icon" variant="sidebar" {...props}>
      <SidebarHeader className="h-14 shrink-0 flex flex-col justify-center border-b border-white/[0.08] px-2 py-0 group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-white/[0.06]">
        <ProductName />
      </SidebarHeader>
      <SidebarContent className="py-2">
        <NavMain sections={visibleSections} />
      </SidebarContent>
      <SidebarFooter className="border-t border-white/[0.08] p-2 group-data-[collapsible=icon]:border-white/[0.06]">
        {!access.data?.isCustom || (access.data.access && access.data.access.activities !== "none") ? <NotificationCentre /> : null}
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
