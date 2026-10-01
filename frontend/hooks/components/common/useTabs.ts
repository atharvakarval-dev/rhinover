import { useEffect, useRef, useState } from "react";

import { usePathname, useSearchParams } from "next/navigation";

interface TabItem {
  id: string;
  label: string;
  href?: string;
}

interface UseTabsOptions {
  tabs: TabItem[];
  defaultTab?: string;
  urlParam?: string;
  onTabChange?: (tabId: string) => void;
}

export function useTabs({
  tabs,
  defaultTab,
  urlParam = "tab",
  onTabChange,
}: UseTabsOptions) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const activeTab = searchParams.get(urlParam) || defaultTab || tabs[0]?.id;
  const [indicatorStyle, setIndicatorStyle] = useState<{
    left: number;
    width: number;
  }>({ left: 0, width: 0 });

  const tabRefs = useRef<{ [key: string]: HTMLAnchorElement | null }>({});
  const containerRef = useRef<HTMLDivElement>(null);

  const getTabHref = (tab: TabItem) => {
    if (tab.href) {
      return tab.href;
    } else {
      return `${pathname}?${urlParam}=${tab.id}`;
    }
  };

  const handleTabClick = (tab: TabItem) => {
    onTabChange?.(tab.id);
  };

  const updateIndicator = () => {
    const activeTabElement = tabRefs.current[activeTab];
    const container = containerRef.current;

    if (activeTabElement && container) {
      const containerRect = container.getBoundingClientRect();
      const tabRect = activeTabElement.getBoundingClientRect();

      setIndicatorStyle({
        left: tabRect.left - containerRect.left,
        width: tabRect.width,
      });
    }
  };

  useEffect(() => {
    updateIndicator();
  }, [activeTab]);

  useEffect(() => {
    const handleResize = () => updateIndicator();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return {
    activeTab,
    indicatorStyle,
    tabRefs,
    containerRef,
    getTabHref,
    handleTabClick,
  };
}

export type { TabItem };
