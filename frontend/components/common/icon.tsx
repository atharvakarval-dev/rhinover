import * as React from "react";

import { cva, type VariantProps } from "class-variance-authority";
import { LucideIcon, LucideProps } from "lucide-react";

import { cn } from "@/lib/utils";

const iconVariants = cva("shrink-0", {
  variants: {
    size: {
      xs: "!w-3 !h-3", // 12px
      sm: "!w-4 !h-4", // 16px
      md: "!w-5 !h-5", // 20px
      lg: "!w-6 !h-6", // 24px
      xl: "!w-7 !h-7", // 28px
    },
    color: {
      default: "text-foreground",
      muted: "text-muted-foreground",
      danger: "text-destructive",
      success: "text-success-foreground",
      primary: "text-primary",
      primaryForeground: "text-primary-foreground",
      secondary: "text-secondary-foreground",
    },
    animated: {
      none: "",
      spin: "animate-spin",
      pulse: "animate-pulse",
    },
  },
  defaultVariants: {
    size: "sm",
    color: "default",
    animated: "none",
  },
});

type Props = Omit<React.HTMLAttributes<SVGElement>, "color"> &
  VariantProps<typeof iconVariants> &
  Omit<LucideProps, "color" | "onAbort"> & {
    icon: LucideIcon;
    className?: string;
  };

export const Icon: React.FC<Props> = ({
  icon: Icon,
  size,
  color,
  animated,
  className,
  ...props
}) => {
  return (
    <Icon
      className={cn(iconVariants({ size, color, animated }), className)}
      {...props}
      strokeWidth={2}
    />
  );
};

// taking color of parent , if specific color , pass it to classname
