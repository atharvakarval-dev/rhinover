import { Text } from "@/components/common/text"
import { DEAL_PRIORITIES, DEAL_PRIORITY_LABELS, DEAL_PRIORITY_LIST } from "@/constants/deals"
import { useDealPriorityUpdate } from "@/hooks/containers/deals/useDealPriorityUpdate";
import { cn } from "@/lib/utils"

interface PriorityTagProps {
    currentPriority?: DEAL_PRIORITIES;
    priority: DEAL_PRIORITIES;
    onClick: () => void;
}

export const priorityClasses = {
        default: {
            background: 'hover:bg-muted',
            dot: 'bg-muted-foreground',
            text: 'text-muted-foreground',
        },
        [DEAL_PRIORITIES.HIGH]: {
            background: 'bg-destructive/30 hover:bg-destructive/30',
            dot: 'bg-destructive',
            text: 'text-destructive/90',
        },
        [DEAL_PRIORITIES.MEDIUM]: {
            background: 'bg-warning/20 hover:bg-warning/30',
            dot: 'bg-warning',
            text: 'text-warning/90',
        },
        [DEAL_PRIORITIES.LOW]: {
            background: 'bg-success/20 hover:bg-success/30',
            dot: 'bg-success',
            text: 'text-success',
        },
    };

const PriorityTag = ({ currentPriority, priority, onClick }: PriorityTagProps) => {
    const classes = priority === currentPriority ? priorityClasses[currentPriority] : priorityClasses.default;
    return (
        <div
            onClick={onClick}
                className={cn(
                'flex cursor-pointer items-center px-2 py-1 rounded-sm mr-2',
                classes.background,
            )}
        >
            <div className={cn(
                    'rounded-4xl h-2 w-2 mr-2',
                    classes.dot
                )}
            />
            <Text className={classes.text}>{DEAL_PRIORITY_LABELS[priority]}</Text>
        </div>
    )
}

export const DealPriorities = () => {
    const { dealDetail, handleUpdate } = useDealPriorityUpdate();
    return (
        <div className="flex justify-end">
            {DEAL_PRIORITY_LIST.map((priority) => (
                <PriorityTag
                    key={priority.value}
                    onClick={() => handleUpdate(priority.value) }
                    priority={priority.value}
                    currentPriority={dealDetail?.priority}
                />
            ))}
        </div>
    )
}