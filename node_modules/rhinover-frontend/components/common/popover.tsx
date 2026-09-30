"use client";

import React from "react";

import {
  Popover as PopoverUI,
  PopoverContent,
  PopoverTrigger,
//   PopoverArrow,
} from "@/components/ui/popover";

interface PopoverProps extends React.ComponentProps<typeof PopoverUI> {
    trigger: React.ReactNode;
    children: React.ReactNode;
}

export const Popover: React.FC<PopoverProps> = ({
    trigger,
    children,
    ...props
}) => {

  return (
    <PopoverUI {...props}>
      <PopoverTrigger className="cursor-pointer hover:opacity-80" asChild>
        {trigger}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        {/* <PopoverArrow className=" fill-white stroke-border [stroke-width:1] before:content-[''] before:absolute before:bottom-0 before:left-0 before:right-0 before:h-[2px] before:bg-white before:translate-y-px" /> */}
        {children}
      </PopoverContent>
    </PopoverUI>
  );
};
