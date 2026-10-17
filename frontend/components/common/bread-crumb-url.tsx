import React, { useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Building2,
  ChevronRight,
  CircleDollarSign,
  Contact2,
  ListTodo,
  Settings,
  Sparkles,
  UserCog,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ROUTES } from '@/constants/routes';

const ROUTE_ICONS: Record<string, LucideIcon> = {
  dashboard: BarChart3,
  deals: CircleDollarSign,
  pipelines: Workflow,
  companies: Building2,
  contacts: Contact2,
  tasks: ListTodo,
  'nurture-queue': Sparkles,
  users: UserCog,
  settings: Settings,
};

export const BreadcrumbUrl = () => {
  const pathName = usePathname();

  const breadcrumbs = useMemo(() => {
    const segments = pathName.split('/').filter(Boolean);

    return segments.map((segment, index) => {
      const path = '/' + segments.slice(0, index + 1).join('/');
      const isLast = index === segments.length - 1;

      // Find route config for this path
      const route = Object.values(ROUTES).find((r) => {
        const routeUrl = typeof r.url === 'string' ? r.url : '';
        if (routeUrl === path) {return true;}
        if (routeUrl.includes(':')) {
          const pattern = routeUrl.replace(/:\w+/g, '[^/]+');
          return new RegExp(`^${pattern}$`).test(path);
        }
        return false;
      });

      const icon = ROUTE_ICONS[(segment || '').toLowerCase()];
      const isId = /^\d+$/.test(segment) || segment.length > 20;
      const rawLabel = route?.breadcrumbLabel || segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ');
      const label = isId ? `#${segment.slice(0, 8)}` : rawLabel;

      return {
        label,
        href: isLast ? undefined : path,
        isCurrentPage: isLast,
        icon,
      };
    });
  }, [pathName]);

  if (breadcrumbs.length === 0) {return null;}

  return (
    <nav aria-label="Breadcrumbs" className="flex items-center gap-2 select-none">
      {/* Workspace Hub tag */}
      <div className="flex items-center gap-1.5 text-spruce-500/90 font-medium">
        <span className="size-1.5 rounded-full bg-verdant-400 shadow-[0_0_6px_#abffae]" />
        <span className="text-[12.5px] text-spruce-700 font-semibold tracking-tight">Rhinover</span>
      </div>

      <ChevronRight className="size-3 text-spruce-300/70 shrink-0" />

      {breadcrumbs.map((crumb, index) => {
        const Icon = crumb.icon;
        const isCurrent = index === breadcrumbs.length - 1;

        return (
          <React.Fragment key={index}>
            {index > 0 && (
              <ChevronRight className="size-3 text-spruce-300/70 shrink-0" />
            )}
            {isCurrent ? (
              <div className="flex items-center gap-1.5 text-spruce-900">
                {Icon && <Icon className="size-3.5 text-spruce-700 shrink-0" />}
                <span className="text-[13.5px] font-semibold text-spruce-900 tracking-[-0.01em]">
                  {crumb.label}
                </span>
              </div>
            ) : (
              <Link
                href={crumb.href || "#"}
                className="flex items-center gap-1.5 text-[12.5px] font-medium text-spruce-mist hover:text-spruce-900 transition-colors"
              >
                {Icon && <Icon className="size-3.5 text-spruce-400 shrink-0" />}
                <span>{crumb.label}</span>
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
