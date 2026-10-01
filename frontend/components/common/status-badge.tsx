import React from "react";

import { Text } from "@/components/common/text";
import { cn } from "@/lib/utils";

export const StatusBadge: React.FC<{
  status: string;
  variant?: "success" | "error" | "warning" | "info";
  className?: string;
}> = React.memo(({ status, variant = "info", className }) => {
  const backgroundVariants = {
    success: "bg-success/10",
    error: "bg-destructive/10",
    warning: "bg-yellow-400/10",
    info: "bg-primary/10",
  };

  const textColorVariants = {
    success: "success" as const,
    error: "danger" as const,
    warning: "default" as const, // Using default since warning isn't available in Text component
    info: "primary" as const,
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-1 rounded-full",
        backgroundVariants[variant],
        className
      )}
    >
      <Text
        as="span"
        variant="caption"
        weight="medium"
        color={textColorVariants[variant]}
      >
        {status}
      </Text>
    </span>
  );
});
StatusBadge.displayName = "StatusBadge";