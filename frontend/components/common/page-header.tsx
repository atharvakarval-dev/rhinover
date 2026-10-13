import React, { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PageHeaderProps {
  /** Lucide icon component to render in the signature spruce badge */
  icon?: LucideIcon;
  /** Custom icon node if not a standard Lucide icon */
  iconNode?: ReactNode;
  /** Primary page title */
  title: string;
  /** Optional record count badge or status tag next to the title */
  badge?: string | number;
  /** Descriptive subtitle explaining the workspace section */
  description?: string;
  /** Action buttons rendered on the right side */
  actions?: ReactNode;
  /** Optional sub-content (filter bars, search inputs, tabs) */
  children?: ReactNode;
  /** Additional custom classes */
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  icon: Icon,
  iconNode,
  title,
  badge,
  description,
  actions,
  children,
  className,
}) => {
  return (
    <div
      className={cn(
        "bg-pure-white border border-charcoal-200/90 rounded-[6px] shadow-xs px-6 py-4 mb-5",
        className
      )}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Icon Badge + Title + Count Badge + Description */}
        <div className="flex items-center gap-3 min-w-0">
          {(Icon || iconNode) && (
            <div className="size-9 rounded-[4px] bg-spruce-900 text-verdant-300 flex items-center justify-center font-bold shrink-0 shadow-xs">
              {Icon ? <Icon className="size-4.5" /> : iconNode}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold text-spruce-950 tracking-tight">
                {title}
              </h1>
              {badge !== undefined && badge !== null && (
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-charcoal-100 text-spruce-700 shrink-0">
                  {badge}
                </span>
              )}
            </div>
            {description && (
              <p className="text-xs text-spruce-600 mt-0.5 truncate sm:text-clip">
                {description}
              </p>
            )}
          </div>
        </div>

        {/* Right: Actions */}
        {actions && (
          <div className="flex items-center gap-2 shrink-0">
            {actions}
          </div>
        )}
      </div>

      {/* Optional Filter / Controls Row */}
      {children && (
        <div className="pt-4 border-t border-charcoal-100/80 mt-4">
          {children}
        </div>
      )}
    </div>
  );
};
