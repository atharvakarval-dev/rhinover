'use client'

import { cn } from '@/lib/utils'
import Link from 'next/link'
import { Text } from '@/components/common/text'
import { useTabs, type TabItem } from '@/hooks/components/common/useTabs'

interface TabsProps {
  tabs: TabItem[]
  defaultTab?: string
  className?: string
  onTabChange?: (tabId: string) => void
  urlParam?: string // Query parameter name for URL-based navigation
}

export function TabLinks({ 
  tabs, 
  defaultTab, 
  className, 
  onTabChange,
  urlParam = 'tab' 
}: TabsProps) {
  const {
    activeTab,
    indicatorStyle,
    tabRefs,
    containerRef,
    getTabHref,
    handleTabClick
  } = useTabs({ tabs, defaultTab, urlParam, onTabChange })

  return (
    <div className={cn("relative", className)}>
      <div 
        ref={containerRef}
        className="flex border-b border-primary/20 dark:border-primary/30"
      >
        {tabs.map((tab) => (
          <Link
            key={tab.id}
            ref={(el) => {
              tabRefs.current[tab.id] = el
            }}
            href={getTabHref(tab)}
            onClick={() => handleTabClick(tab)}
            className={cn(
              "relative px-6 py-3 group",
              "hover:text-gray-900 dark:hover:text-gray-100",
              "focus:outline-none"
            )}
          >
            <Text
              variant="body"
              weight="medium"
              className="hover:text-foreground/70 dark:hover:text-gray-100"
              color={activeTab === tab.id ? "default" : "muted"}
            >
              {tab.label}
            </Text>
          </Link>
        ))}
      </div>
      
      <div
        className="absolute bottom-0 h-0.5 bg-primary dark:bg-gray-100 transition-all duration-300 ease-in-out"
        style={{
          left: `${indicatorStyle.left}px`,
          width: `${indicatorStyle.width}px`,
        }}
      />
    </div>
  )
}

export type { TabItem, TabsProps }