import React from "react";

import { DEAL_PRIORITIES, DEAL_PRIORITY_LABELS } from "@/constants/deals";
import { cn } from "@/lib/utils";

import { priorityClasses } from "./deal-priorities";

interface DealPriorityTagProps {
  priority?: string;
}

export const DealPriorityTag = ({ priority }: DealPriorityTagProps) => {
  if (!priority) {
    return null;
  }

  const classes =
    priorityClasses[priority as DEAL_PRIORITIES] || priorityClasses.default;

  return (
    <div className={cn("inline-flex items-center px-1.5 py-0.5 rounded-[2px] text-[10px] font-[475]", classes.background)}>
      <div className={cn("size-1.5 rounded-[2px] mr-1", classes.dot)} />
      <span className={classes.text}>
        {DEAL_PRIORITY_LABELS[priority as DEAL_PRIORITIES]}
      </span>
    </div>
  );
};
