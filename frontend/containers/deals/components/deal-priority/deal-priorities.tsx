"use client";

import React from "react";
import {
  DEAL_PRIORITIES,
  DEAL_PRIORITY_LABELS,
  DEAL_PRIORITY_LIST,
} from "@/constants/deals";
import { useDealPriorityUpdate } from "@/hooks/containers/deals/useDealPriorityUpdate";
import { cn } from "@/lib/utils";

interface PriorityTagProps {
  currentPriority?: string;
  priority: DEAL_PRIORITIES;
  onClick: () => void;
}

export const priorityClasses = {
  default: {
    background: "bg-transparent text-spruce-mist hover:text-spruce-900 hover:bg-pure-white/50",
    dot: "bg-spruce-mist/40",
    text: "text-spruce-mist",
  },
  [DEAL_PRIORITIES.HIGH]: {
    background: "bg-[#fdf0e9] border border-[#863d1c]/25 text-[#863d1c] shadow-xs",
    dot: "bg-[#863d1c]",
    text: "text-[#863d1c]",
  },
  [DEAL_PRIORITIES.MEDIUM]: {
    background: "bg-[#fff9e6] border border-[#83611c]/25 text-[#83611c] shadow-xs",
    dot: "bg-[#83611c]",
    text: "text-[#83611c]",
  },
  [DEAL_PRIORITIES.LOW]: {
    background: "bg-[#eafde8] border border-[#abffae]/60 text-[#032125] shadow-xs",
    dot: "bg-[#41a251]",
    text: "text-[#032125]",
  },
};

const PriorityTag = ({
  currentPriority,
  priority,
  onClick,
}: PriorityTagProps) => {
  const isSelected = priority === currentPriority;
  const classes = isSelected
    ? priorityClasses[priority]
    : priorityClasses.default;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex cursor-pointer items-center px-2.5 py-1 rounded-full text-xs font-[475] transition-all select-none",
        classes.background,
      )}
    >
      <div className={cn("size-1.5 rounded-full mr-1.5 transition-colors", classes.dot)} />
      <span className={classes.text}>{DEAL_PRIORITY_LABELS[priority]}</span>
    </button>
  );
};

interface DealPrioritiesProps {
  className?: string;
  showLabel?: boolean;
}

export const DealPriorities = ({ className, showLabel = false }: DealPrioritiesProps) => {
  const { dealDetail, handleUpdate } = useDealPriorityUpdate();

  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      {showLabel && (
        <span className="text-xs font-medium text-spruce-600">Priority:</span>
      )}
      <div className="inline-flex items-center p-0.5 rounded-full bg-charcoal-mist border border-charcoal-100 gap-0.5">
        {DEAL_PRIORITY_LIST.map((priority) => (
          <PriorityTag
            key={priority.value}
            onClick={() => handleUpdate(priority.value)}
            priority={priority.value}
            currentPriority={dealDetail?.priority}
          />
        ))}
      </div>
    </div>
  );
};
