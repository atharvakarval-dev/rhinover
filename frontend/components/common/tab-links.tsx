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
        className="flex border-b border-charcoal-100 gap-1 overflow-x-auto no-scrollbar scroll-smooth"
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
                "relative px-3 py-2 transition-all focus:outline-none rounded-[4px] whitespace-nowrap inline-flex items-center shrink-0 text-xs",
                isActive
                  ? "text-spruce-950 font-semibold"
                  : "text-spruce-600 hover:text-spruce-950 hover:bg-charcoal-mist"
              )}
            >
              <Text
                variant="body"
                className={cn(
                  "transition-colors text-xs",
                  isActive ? "text-spruce-950 font-semibold" : "text-spruce-600"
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