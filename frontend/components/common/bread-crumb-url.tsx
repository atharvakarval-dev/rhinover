import React, { useMemo } from 'react';

import { usePathname } from 'next/navigation';

import { Text } from "@/components/common/text";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { ROUTES } from '@/constants/routes';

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

        // Exact match
        if (routeUrl === path) {return true;}

        // Match dynamic segments (e.g., /deals/:id matches /deals/123)
        if (routeUrl.includes(':')) {
          const pattern = routeUrl.replace(/:\w+/g, '[^/]+');
          const regex = new RegExp(`^${pattern}$`);
          return regex.test(path);
        }

        return false;
      });

      return {
        label: route?.breadcrumbLabel || segment.charAt(0).toUpperCase() + segment.slice(1),
        href: isLast ? undefined : path,
        isCurrentPage: isLast,
      };
    });
  }, [pathName]);

  if (breadcrumbs.length === 0) {return null;}

  return (
    <Breadcrumb>
      <BreadcrumbList className="text-xs font-[475]">
        {breadcrumbs.map((crumb, index) => (
          <React.Fragment key={index}>
            <BreadcrumbItem>
              {crumb.isCurrentPage ? (
                <BreadcrumbPage>
                  <span className="text-spruce-900 font-medium">{crumb.label}</span>
                </BreadcrumbPage>
              ) : (
                <BreadcrumbLink href={crumb.href} className="text-spruce-mist hover:text-spruce-900 transition-colors">
                  <span>{crumb.label}</span>
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
            {index < breadcrumbs.length - 1 && <BreadcrumbSeparator className="text-spruce-mist/40" />}
          </React.Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
