import React from "react";

import { cn } from "@/lib/utils";

export const StatusBadge: React.FC<{
  status: string;
  variant?: "success" | "error" | "warning" | "info";
  className?: string;
  showDot?: boolean;
}> = React.memo(({ status, variant = "info", className, showDot = true }) => {
  const badgeConfig = {
    success: {
      bg: "bg-[#eafde8] text-[#032125] border-[#abffae]/60",
      dot: "bg-[#41a251]",
    },
    error: {
      bg: "bg-[#fdf0e9] text-[#863d1c] border-[#863d1c]/25",
      dot: "bg-[#863d1c]",
    },
    warning: {
      bg: "bg-[#fff9e6] text-[#83611c] border-[#83611c]/25",
      dot: "bg-[#83611c]",
    },
    info: {
      bg: "bg-[#e2f4ff] text-[#123a88] border-[#123a88]/20",
      dot: "bg-[#0a6de6]",
    },
  };

  const current = badgeConfig[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[2px] text-xs font-[475] border tracking-[0.01em]",
        current.bg,
        className
      )}
    >
      {showDot && (
        <span className={cn("size-1.5 rounded-[2px] shrink-0", current.dot)} />
      )}
      <span>{status}</span>
    </span>
  );
});
StatusBadge.displayName = "StatusBadge";