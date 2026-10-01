import React from "react";

import { Text } from "@/components/common/text";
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
    <div className={cn("px-2 py-1 rounded-sm", classes.background)}>
      <Text className={classes.text} size="xs" weight="light">
        {DEAL_PRIORITY_LABELS[priority as DEAL_PRIORITIES]}
      </Text>
    </div>
  );
};
