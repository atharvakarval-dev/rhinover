import React, { useEffect, useState } from 'react';
import { Text } from "@/components/common/text";
import { cn } from '@/lib/utils';

interface TabsProps {
  tabs: Array<{
    value: any;
    label: string
  }>
  activeTab?: any;
  className?: string;
  onTabChange: (tabId: any) => void
}

export const Tab = (props: TabsProps) => {
    const [active, setActive] = useState(props.activeTab);

    useEffect(() => {
        setActive(props.activeTab);
    }, [props.activeTab]);

    const handleTabChange = (tabId: any) => {
        setActive(tabId);
        props.onTabChange(tabId);
    }

    return (
        <div className="flex mx-4">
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
