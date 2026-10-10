import { Text } from "@/components/common/text";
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
    background: "bg-charcoal-mist border border-charcoal-100 text-spruce-mist",
    dot: "bg-spruce-mist",
    text: "text-spruce-mist",
  },
  [DEAL_PRIORITIES.HIGH]: {
    background: "bg-[#fdf0e9] border border-[#863d1c]/25 text-[#863d1c]",
    dot: "bg-[#863d1c]",
    text: "text-[#863d1c]",
  },
  [DEAL_PRIORITIES.MEDIUM]: {
    background: "bg-[#fff9e6] border border-[#83611c]/25 text-[#83611c]",
    dot: "bg-[#83611c]",
    text: "text-[#83611c]",
  },
  [DEAL_PRIORITIES.LOW]: {
    background: "bg-[#eafde8] border border-[#abffae]/60 text-[#032125]",
    dot: "bg-[#41a251]",
    text: "text-[#032125]",
  },
};

const PriorityTag = ({
  currentPriority,
  priority,
  onClick,
}: PriorityTagProps) => {
  const classes =
    priority === currentPriority
      ? priorityClasses[priority]
      : priorityClasses.default;
  return (
    <div
      onClick={onClick}
      className={cn(
        "flex cursor-pointer items-center px-2 py-0.5 rounded-[2px] mr-2 text-xs font-[475] transition-all",
        classes.background,
      )}
    >
      <div className={cn("size-1.5 rounded-[2px] mr-1.5", classes.dot)} />
      <span className={classes.text}>{DEAL_PRIORITY_LABELS[priority]}</span>
    </div>
  );
};

export const DealPriorities = () => {
  const { dealDetail, handleUpdate } = useDealPriorityUpdate();
  return (
    <div className="flex justify-end gap-1">
      {DEAL_PRIORITY_LIST.map((priority) => (
        <PriorityTag
          key={priority.value}
          onClick={() => handleUpdate(priority.value)}
          priority={priority.value}
          currentPriority={dealDetail?.priority}
        />
      ))}
    </div>
  );
};
