import React from 'react';

import { Text } from "@/components/common/text";
import { cn } from '@/lib/utils';

interface TabsProps<T extends string | number> {
  tabs: Array<{ value: T; label: string }>;
  activeTab?: T;
  className?: string;
  onTabChange: (tabId: T) => void;
}

export const Tab = <T extends string | number>(props: TabsProps<T>) => {
    const active = props.activeTab ?? props.tabs[0]?.value;

    const handleTabChange = (tabId: T) => {
        props.onTabChange(tabId);
    }

    return (
        <div className={cn("flex mx-4", props.className)}>
            {props.tabs.map((tab, index) => {
                const isActive = tab.value === active;
                return (
                    <div
                        onClick={() => handleTabChange(tab.value)}
                        key={tab.value}
                        className={cn(
                            "flex-1 text-center px-4 py-2 border-1",
                            !isActive && "bg-foreground/5",
                            isActive && "border-b-2 border-b-primary",
                            isActive && index === props.tabs.length - 1 && "border-l-0",
                            isActive && index === 0 && "border-r-0",
                            isActive && index !== 0 && index !== props.tabs.length - 1 && "border-r-0 border-l-0",
                        )}
                    >
                        <Text weight="light">{tab.label}</Text>
                    </div>
                )
            })}
        </div>
    )
}
