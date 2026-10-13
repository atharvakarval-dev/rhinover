'use client'

import Link from 'next/link'

import { Text } from '@/components/common/text'
import { useTabs, type TabItem } from '@/hooks/components/common/useTabs'
import { cn } from '@/lib/utils'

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
        className="flex border-b border-charcoal-100 gap-2"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <Link
              key={tab.id}
              ref={(el) => {
                tabRefs.current[tab.id] = el
              }}
              href={getTabHref(tab)}
              onClick={() => handleTabClick(tab)}
              className={cn(
                "relative px-4 py-2.5 transition-colors focus:outline-none rounded-[2px] whitespace-nowrap inline-flex items-center shrink-0",
                isActive
                  ? "text-spruce-900 font-medium"
                  : "text-spruce-mist hover:text-spruce-900 hover:bg-charcoal-mist/80"
              )}
            >
              <Text
                variant="body"
                className={cn(
                  "transition-colors",
                  isActive ? "text-spruce-900 font-medium" : "text-spruce-mist"
                )}
              >
                {tab.label}
              </Text>
            </Link>
          );
        })}
      </div>

      <div
        className="absolute bottom-0 h-[2px] bg-spruce-900 transition-all duration-200 ease-in-out"
        style={{
          left: `${indicatorStyle.left}px`,
          width: `${indicatorStyle.width}px`,
        }}
      />
    </div>
  )
}

export type { TabItem, TabsProps }