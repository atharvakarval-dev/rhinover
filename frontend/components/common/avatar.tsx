import React from "react";

import Image from "next/image";

import { Text } from "@/components/common/text";
import { cn } from "@/lib/utils";

export const Avatar: React.FC<{
  name?: string;
  src?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  fallbackClassName?: string;
}> = React.memo(
  ({ name = "", src, size = "md", className, fallbackClassName }) => {
    const sizes = {
      sm: "w-6 h-6 text-xs",
      md: "w-8 h-8 text-sm",
      lg: "w-10 h-10 text-base",
    };

    const initials = name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    if (src) {
      return (
        <Image
          src={src}
          alt={name}
          width={40}
          height={40}
          unoptimized
          className={cn("rounded-full object-cover", sizes[size], className)}
        />
      );
    }

    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-full bg-gradient-to-br from-primary to-purple-600 text-primary-foreground",
          sizes[size],
          fallbackClassName,
          className
        )}
      >
        <Text variant="caption" weight="semibold" className="text-current">
          {initials}
        </Text>
      </div>
    );
  }
);
Avatar.displayName = "Avatar";
