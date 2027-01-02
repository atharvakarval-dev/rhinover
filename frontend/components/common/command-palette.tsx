"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Braces,
  Building2,
  CircleDollarSign,
  Clock,
  Contact2,
  ListFilter,
  ListTodo,
  LucideIcon,
  PhoneCall,
  PlusCircle,
  PlugZap,
  Package,
  Search,
  Settings,
  Sparkles,
  UserCheck,
  UserPlus,
  Workflow,
} from "lucide-react";
import { useRouter } from "next/navigation";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { api } from "@/config/http-api/http-api";
import { cn } from "@/lib/utils";
import { LogCallModal } from "@/components/modals/log-call-modal";
import { LeadForm } from "@/components/forms/lead-form";
import { formatDuration } from "@/components/modals/call-log-detail-modal";

interface SearchRecord {
  id: number;
  firstName?: string;
  lastName?: string;
  email?: string;
  name?: string;
  domain?: string;
  leadName?: string;
  companyName?: string;
  status?: string;
  leadTemperature?: string;
  callerName?: string;
  receiverName?: string;
  fromNumber?: string;
  toNumber?: string;
  type?: string;
  duration?: number;
  sku?: string;
  unitPrice?: number;
  category?: string;
}

interface RecentRecord {
  id: number;
  objectType: "contact" | "company" | "deal" | "lead" | "callLog" | "product";
  recordId: number;
  record: { id: number; name: string; detail: string };
}

interface SearchResponse {
  contacts: SearchRecord[];
  companies: SearchRecord[];
  deals: SearchRecord[];
  leads?: SearchRecord[];
  callLogs?: SearchRecord[];
  products?: SearchRecord[];
}

interface PaletteItem {
  label: string;
  detail: string;
  href?: string;
  onClick?: () => void;
  icon: LucideIcon;
  category: "Navigation" | "Quick Actions" | "Settings" | "Records" | "Recent";
  badge?: string;
  shortcut?: string;
}

const navigationActions: PaletteItem[] = [
  {
    label: "Dashboard",
    detail: "View revenue metrics, performance, and deal conversion funnel",
    href: "/dashboard",
    icon: BarChart3,
    category: "Navigation",
  },
  {
    label: "Deals",
    detail: "Manage active pipelines, opportunity stages, and deal values",
    href: "/deals",
    icon: CircleDollarSign,
    category: "Navigation",
  },
  {
    label: "Leads",
    detail: "Capture prospects, qualification status, and convert to contacts",
    href: "/leads",
    icon: UserCheck,
    category: "Navigation",
  },
  {
    label: "Call Logs",
    detail: "View logged inbound/outbound calls, durations, and recordings",
    href: "/call-logs",
    icon: PhoneCall,
    category: "Navigation",
  },
  {
    label: "Products Catalog",
    detail: "Manage products, services, SKUs, and default quoting rates",
    href: "/products",
    icon: Package,
    category: "Navigation",
  },
  {
    label: "Pipelines",
    detail: "Configure deal stages, probabilities, and sales progression",
    href: "/pipelines",
    icon: Workflow,
    category: "Navigation",
  },
  {
    label: "Companies",
    detail: "Browse organizational accounts, company domains, and team sizes",
    href: "/companies",
    icon: Building2,
    category: "Navigation",
  },
  {
    label: "Contacts",
    detail: "Manage individual relationship records, leads, and decision makers",
    href: "/contacts",
    icon: Contact2,
    category: "Navigation",
  },
  {
    label: "Tasks",
    detail: "Review execution tasks, scheduled calls, and action items",
    href: "/tasks",
    icon: ListTodo,
    category: "Navigation",
  },
  {
    label: "Nurture Queue",
    detail: "Automated prospect follow-up sequences and AI cadence",
    href: "/nurture-queue",
    icon: Sparkles,
    category: "Navigation",
    badge: "Auto",
  },
];

const settingsActions: PaletteItem[] = [
  {
    label: "Custom Properties",
    detail: "Configure extensible fields and custom schema attributes",
    href: "/settings/properties",
    icon: Braces,
    category: "Settings",
  },
  {
    label: "Saved Views & Filters",
    detail: "Manage segmented filter views, saved columns, and workflows",
    href: "/settings/views",
    icon: ListFilter,
    category: "Settings",
  },
  {
    label: "Integrations & APIs",
    detail: "Connect Calendly, external webhooks, and security API keys",
    href: "/settings/integrations",
    icon: PlugZap,
    category: "Settings",
  },
  {
    label: "Workspace Settings",
    detail: "General ecosystem settings and administrative data controls",
    href: "/settings",
    icon: Settings,
    category: "Settings",
  },
];

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [searchFailed, setSearchFailed] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLogCallOpen, setIsLogCallOpen] = useState(false);
  const [isCreateLeadOpen, setIsCreateLeadOpen] = useState(false);
  const [results, setResults] = useState<SearchResponse>({
    contacts: [],
    companies: [],
    deals: [],
    leads: [],
    callLogs: [],
  });
  const [recent, setRecent] = useState<RecentRecord[]>([]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setSelectedIndex(0);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    setSearchFailed(false);
    if (!open || query.trim().length < 2) {
      setIsSearching(false);
      setResults({ contacts: [], companies: [], deals: [], leads: [], callLogs: [], products: [] });
      return;
    }
    const controller = new AbortController();
    setIsSearching(true);
    const timer = window.setTimeout(() => {
      api
        .get<SearchResponse>("search", {
          params: { q: query.trim() },
          signal: controller.signal,
        })
        .then(({ data }) => {
          setResults({
            contacts: data?.contacts ?? [],
            companies: data?.companies ?? [],
            deals: data?.deals ?? [],
            leads: data?.leads ?? [],
            callLogs: data?.callLogs ?? [],
            products: data?.products ?? [],
          });
        })
        .catch(() => {
          if (!controller.signal.aborted) {
            setResults({ contacts: [], companies: [], deals: [], leads: [], callLogs: [], products: [] });
            setSearchFailed(true);
          }
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setIsSearching(false);
          }
        });
    }, 180);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, query]);

  useEffect(() => {
    if (!open || query.trim()) {
      return;
    }
    api
      .get<RecentRecord[]>("search/recent")
      .then(({ data }) => setRecent(data))
      .catch(() => setRecent([]));
  }, [open, query]);

  const quickActions: PaletteItem[] = useMemo(
    () => [
      {
        label: "Log a Call",
        detail: "Log an inbound or outbound call with duration, notes, and recording",
        onClick: () => setIsLogCallOpen(true),
        icon: PhoneCall,
        category: "Quick Actions",
        badge: "Action",
      },
      {
        label: "Create New Lead",
        detail: "Quickly capture and qualify a new prospective sales lead",
        onClick: () => setIsCreateLeadOpen(true),
        icon: UserPlus,
        category: "Quick Actions",
        badge: "Action",
      },
      {
        label: "Create Deal",
        detail: "Open deals pipeline to start a new sales opportunity",
        href: "/deals",
        icon: CircleDollarSign,
        category: "Quick Actions",
      },
      {
        label: "Create Contact",
        detail: "Add an individual relationship record or decision maker",
        href: "/contacts",
        icon: Contact2,
        category: "Quick Actions",
      },
      {
        label: "Create Company",
        detail: "Register a new organizational account or business domain",
        href: "/companies",
        icon: Building2,
        category: "Quick Actions",
      },
      {
        label: "Create Task",
        detail: "Schedule a follow-up task, deadline, or milestone",
        href: "/tasks",
        icon: ListTodo,
        category: "Quick Actions",
      },
    ],
    [],
  );

  const records = useMemo(
    () => [
      ...(results.contacts ?? []).map((record) => ({
        label: `${record.firstName ?? ""} ${record.lastName ?? ""}`.trim() || "Unnamed Contact",
        detail: record.email ?? "Contact Record",
        href: `/contacts/${record.id}`,
        icon: Contact2,
        category: "Records" as const,
        badge: "Contact",
      })),
      ...(results.companies ?? []).map((record) => ({
        label: record.name ?? "Unnamed Company",
        detail: record.domain ?? "Company Record",
        href: `/companies/${record.id}`,
        icon: Building2,
        category: "Records" as const,
        badge: "Company",
      })),
      ...(results.deals ?? []).map((record) => ({
        label: record.name ?? "Unnamed Deal",
        detail: "Opportunity Deal Record",
        href: `/deals/${record.id}`,
        icon: CircleDollarSign,
        category: "Records" as const,
        badge: "Deal",
      })),
      ...(results.leads ?? []).map((record) => ({
        label: record.leadName || "Unnamed Lead",
        detail: record.companyName
          ? `${record.companyName} • ${record.status || "Lead"}`
          : record.email || "Lead Record",
        href: `/leads/${record.id}`,
        icon: UserCheck,
        category: "Records" as const,
        badge: "Lead",
      })),
      ...(results.callLogs ?? []).map((record) => {
        const title =
          record.callerName && record.receiverName
            ? `${record.callerName} → ${record.receiverName}`
            : record.callerName || record.receiverName || `Call #${record.id}`;
        const durationStr = record.duration ? formatDuration(record.duration) : "0s";
        return {
          label: title,
          detail: `${record.type === "INBOUND" ? "Inbound" : "Outbound"} Call • ${durationStr}`,
          href: "/call-logs",
          icon: PhoneCall,
          category: "Records" as const,
          badge: "Call Log",
        };
      }),
      ...(results.products ?? []).map((record) => ({
        label: record.name || "Unnamed Product",
        detail: `SKU: ${record.sku || "--"} • ${record.category || "Product"}`,
        href: "/products",
        icon: Package,
        category: "Records" as const,
        badge: "Product",
      })),
    ],
    [results],
  );

  const choose = (item: PaletteItem) => {
    close();
    if (item.onClick) {
      item.onClick();
    } else if (item.href) {
      const target = item.href;
      router.push(target);
    }
  };

  const filteredQuickActions = quickActions.filter((item) =>
    `${item.label} ${item.detail}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  const filteredNavigation = navigationActions.filter((item) =>
    `${item.label} ${item.detail}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  const filteredSettings = settingsActions.filter((item) =>
    `${item.label} ${item.detail}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );

  const recentItems: PaletteItem[] = useMemo(
    () =>
      recent.map((item) => {
        let href = `/contacts/${item.recordId}`;
        let icon: LucideIcon = Contact2;
        if (item.objectType === "company") {
          href = `/companies/${item.recordId}`;
          icon = Building2;
        } else if (item.objectType === "deal") {
          href = `/deals/${item.recordId}`;
          icon = CircleDollarSign;
        } else if (item.objectType === "lead") {
          href = `/leads/${item.recordId}`;
          icon = UserCheck;
        } else if (item.objectType === "callLog") {
          href = `/call-logs`;
          icon = PhoneCall;
        }
        return {
          label: item.record.name || `${item.objectType} #${item.recordId}`,
          detail: item.record.detail || `Recently viewed ${item.objectType}`,
          href,
          icon,
          category: "Recent" as const,
          badge: item.objectType,
        };
      }),
    [recent],
  );

  // Flat list of selectable items for keyboard up/down navigation
  const activeItems: PaletteItem[] = useMemo(() => {
    if (query.trim().length >= 2) {
      return [...records, ...filteredQuickActions, ...filteredNavigation, ...filteredSettings];
    }
    if (query.trim().length > 0) {
      return [...filteredQuickActions, ...filteredNavigation, ...filteredSettings];
    }
    return [...quickActions, ...recentItems, ...navigationActions, ...settingsActions];
  }, [query, records, filteredQuickActions, filteredNavigation, filteredSettings, quickActions, recentItems]);

  // Reset selectedIndex whenever active items change
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (activeItems.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % activeItems.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + activeItems.length) % activeItems.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (activeItems[selectedIndex]) {
        choose(activeItems[selectedIndex]);
      }
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        type="button"
        aria-label="Search records, deals, and actions"
        className="group relative flex h-8.5 w-56 sm:w-64 md:w-72 lg:w-80 items-center justify-between rounded-[4px] border border-charcoal-100 bg-pure-white hover:bg-charcoal-mist/40 hover:border-spruce-700/30 px-3 text-xs text-spruce-mist transition-all duration-150 cursor-pointer shadow-xs hover:shadow-sm"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Search className="size-3.5 shrink-0 text-spruce-400 group-hover:text-spruce-700 transition-colors" />
          <span className="truncate text-[12px] text-spruce-mist/90 group-hover:text-spruce-900 font-normal">
            Search records, deals, actions…
          </span>
        </div>
        <kbd className="inline-flex h-5 items-center gap-0.5 rounded-[2px] border border-charcoal-100 bg-charcoal-mist px-1.5 font-mono text-[10px] font-medium text-spruce-500 shadow-2xs select-none group-hover:border-spruce-700/20 group-hover:text-spruce-700">
          <span className="text-[10px]">⌘</span>K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="top-[15%] translate-y-0 p-0 sm:max-w-xl rounded-[4px] border border-charcoal-100 bg-pure-white shadow-[0_20px_60px_-15px_rgba(0,25,28,0.2),0_0_0_1px_rgba(0,0,0,0.04)] overflow-hidden"
          showCloseButton={false}
        >
          <DialogHeader className="sr-only">
            <DialogTitle>Search and quick actions</DialogTitle>
            <DialogDescription>
              Search CRM records or quickly jump to any workspace section.
            </DialogDescription>
          </DialogHeader>

          {/* Search Header */}
          <div className="flex items-center gap-3 border-b border-charcoal-100 px-4 py-3 bg-pure-white shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
            <div className="size-7 rounded-[3px] bg-spruce-900/5 flex items-center justify-center text-spruce-700 border border-charcoal-100 shrink-0">
              <Search className="size-3.5 text-spruce-700" />
            </div>
            <Input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search records, settings, and quick actions…"
              className="border-0 shadow-none focus-visible:ring-0 focus-visible:shadow-none bg-transparent text-spruce-900 font-[475] text-[13.5px] h-8 p-0 placeholder:text-spruce-mist/70"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="text-[11px] text-spruce-400 hover:text-spruce-700 px-1.5 py-0.5 rounded-[2px] transition-colors"
              >
                Clear
              </button>
            )}
            <kbd className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono font-medium rounded-[3px] border border-charcoal-100 bg-charcoal-mist text-spruce-500 shadow-2xs select-none">
              ESC
            </kbd>
          </div>

          {/* Results List */}
          <div className="max-h-[62vh] overflow-y-auto p-2 divide-y divide-charcoal-100/40">
            {isSearching && records.length === 0 ? (
              <div className="py-10 px-4 text-center">
                <p className="text-xs font-medium text-spruce-600">Searching CRM records…</p>
              </div>
            ) : activeItems.length === 0 ? (
              <div className="py-12 px-4 text-center">
                <div className="size-10 rounded-[4px] bg-spruce-900/5 border border-charcoal-100 flex items-center justify-center mx-auto mb-2 text-spruce-400">
                  <Search className="size-5" />
                </div>
                <p className="text-sm font-semibold text-spruce-900">No matching records or actions</p>
                <p className="text-xs text-spruce-mist mt-0.5">
                  {searchFailed ? "Search failed. Please try again." : "Try a contact name, company domain, lead, or deal."}
                </p>
              </div>
            ) : query.trim().length > 0 ? (
              <div className="space-y-3 pb-1">
                {records.length > 0 && (
                  <div>
                    <div className="px-3 pt-1.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-spruce-400 select-none">
                      CRM Records ({records.length})
                    </div>
                    <div className="space-y-0.5">
                      {records.map((item) => {
                        const globalIndex = activeItems.indexOf(item);
                        return (
                          <PaletteButton
                            key={`${item.label}-${globalIndex}`}
                            item={item}
                            isSelected={globalIndex === selectedIndex}
                            onChoose={choose}
                            onHover={() => setSelectedIndex(globalIndex)}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
                {filteredQuickActions.length > 0 && (
                  <div>
                    <div className="px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-spruce-400 select-none">
                      Quick Actions ({filteredQuickActions.length})
                    </div>
                    <div className="space-y-0.5">
                      {filteredQuickActions.map((item) => {
                        const globalIndex = activeItems.indexOf(item);
                        return (
                          <PaletteButton
                            key={`${item.label}-${globalIndex}`}
                            item={item}
                            isSelected={globalIndex === selectedIndex}
                            onChoose={choose}
                            onHover={() => setSelectedIndex(globalIndex)}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
                {filteredNavigation.length > 0 && (
                  <div>
                    <div className="px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-spruce-400 select-none">
                      Navigation ({filteredNavigation.length})
                    </div>
                    <div className="space-y-0.5">
                      {filteredNavigation.map((item) => {
                        const globalIndex = activeItems.indexOf(item);
                        return (
                          <PaletteButton
                            key={`${item.label}-${globalIndex}`}
                            item={item}
                            isSelected={globalIndex === selectedIndex}
                            onChoose={choose}
                            onHover={() => setSelectedIndex(globalIndex)}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
                {filteredSettings.length > 0 && (
                  <div>
                    <div className="px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-spruce-400 select-none">
                      Settings ({filteredSettings.length})
                    </div>
                    <div className="space-y-0.5">
                      {filteredSettings.map((item) => {
                        const globalIndex = activeItems.indexOf(item);
                        return (
                          <PaletteButton
                            key={`${item.label}-${globalIndex}`}
                            item={item}
                            isSelected={globalIndex === selectedIndex}
                            onChoose={choose}
                            onHover={() => setSelectedIndex(globalIndex)}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3 pb-1">
                <div>
                  <div className="px-3 pt-1.5 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-spruce-400 select-none flex items-center gap-1.5">
                    <Sparkles className="size-3 text-spruce-400" />
                    Quick Actions
                  </div>
                  <div className="space-y-0.5">
                    {quickActions.map((item) => {
                      const globalIndex = activeItems.indexOf(item);
                      return (
                        <PaletteButton
                          key={`${item.label}-${globalIndex}`}
                          item={item}
                          isSelected={globalIndex === selectedIndex}
                          onChoose={choose}
                          onHover={() => setSelectedIndex(globalIndex)}
                        />
                      );
                    })}
                  </div>
                </div>
                {recentItems.length > 0 && (
                  <div>
                    <div className="px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-spruce-400 select-none flex items-center gap-1.5">
                      <Clock className="size-3 text-spruce-400" />
                      Recently Viewed
                    </div>
                    <div className="space-y-0.5">
                      {recentItems.map((item) => {
                        const globalIndex = activeItems.indexOf(item);
                        return (
                          <PaletteButton
                            key={`${item.label}-${globalIndex}`}
                            item={item}
                            isSelected={globalIndex === selectedIndex}
                            onChoose={choose}
                            onHover={() => setSelectedIndex(globalIndex)}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}
                <div>
                  <div className="px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-spruce-400 select-none">
                    Navigation & CRM Modules
                  </div>
                  <div className="space-y-0.5">
                    {navigationActions.map((item) => {
                      const globalIndex = activeItems.indexOf(item);
                      return (
                        <PaletteButton
                          key={`${item.label}-${globalIndex}`}
                          item={item}
                          isSelected={globalIndex === selectedIndex}
                          onChoose={choose}
                          onHover={() => setSelectedIndex(globalIndex)}
                        />
                      );
                    })}
                  </div>
                </div>
                <div>
                  <div className="px-3 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-spruce-400 select-none">
                    Settings & Architecture
                  </div>
                  <div className="space-y-0.5">
                    {settingsActions.map((item) => {
                      const globalIndex = activeItems.indexOf(item);
                      return (
                        <PaletteButton
                          key={`${item.label}-${globalIndex}`}
                          item={item}
                          isSelected={globalIndex === selectedIndex}
                          onChoose={choose}
                          onHover={() => setSelectedIndex(globalIndex)}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Customer.io Keyboard Nav Footer */}
          <div className="flex items-center justify-between border-t border-charcoal-100 px-4 py-2.5 bg-charcoal-mist/70 text-[11px] text-spruce-mist select-none">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.2 rounded-[2px] bg-pure-white border border-charcoal-100 text-[10px] font-mono shadow-2xs">↑</kbd>
                <kbd className="px-1 py-0.2 rounded-[2px] bg-pure-white border border-charcoal-100 text-[10px] font-mono shadow-2xs">↓</kbd>
                <span className="ml-0.5">Navigate</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.2 rounded-[2px] bg-pure-white border border-charcoal-100 text-[10px] font-mono shadow-2xs">↵</kbd>
                <span className="ml-0.5">Select</span>
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.2 rounded-[2px] bg-pure-white border border-charcoal-100 text-[10px] font-mono shadow-2xs">ESC</kbd>
                <span className="ml-0.5">Close</span>
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-spruce-500 font-medium">
              <span className="size-1.5 rounded-full bg-verdant-400 shadow-[0_0_6px_#abffae]" />
              <span className="text-[11px] font-medium tracking-tight">Rhinover Search</span>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <LogCallModal
        open={isLogCallOpen}
        onClose={() => setIsLogCallOpen(false)}
      />
      <LeadForm
        open={isCreateLeadOpen}
        onClose={() => setIsCreateLeadOpen(false)}
        triggerButton={false}
      />
    </>
  );
}

function PaletteButton({
  item,
  isSelected,
  onChoose,
  onHover,
}: {
  item: PaletteItem;
  isSelected: boolean;
  onChoose: (item: PaletteItem) => void;
  onHover: () => void;
}) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      data-selected={isSelected}
      onMouseEnter={onHover}
      onClick={() => onChoose(item)}
      className={cn(
        "group w-full flex items-center gap-3.5 px-3 py-2 text-left rounded-[3px] transition-all duration-120 cursor-pointer outline-hidden relative",
        isSelected
          ? "bg-charcoal-mist border-l-2 border-spruce-900 text-spruce-950 shadow-2xs"
          : "hover:bg-charcoal-mist/60 text-spruce-900 border-l-2 border-transparent"
      )}
    >
      <span
        className={cn(
          "size-7.5 shrink-0 flex items-center justify-center rounded-[3px] border transition-all duration-120 shadow-2xs",
          isSelected
            ? "bg-spruce-900 text-pure-white border-spruce-900 shadow-xs"
            : "bg-spruce-900/5 text-spruce-700 border-charcoal-100 group-hover:bg-spruce-900 group-hover:text-pure-white group-hover:border-spruce-900"
        )}
      >
        <Icon className="size-3.5 shrink-0" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-[13px] font-semibold text-spruce-900 leading-tight">
            {item.label}
          </span>
          {item.badge && (
            <span
              className={cn(
                "text-[9px] uppercase font-bold px-1.5 py-0.2 rounded-[2px] tracking-wider",
                item.badge.toLowerCase() === "auto"
                  ? "bg-verdant-400/20 text-spruce-900 border border-verdant-400/30"
                  : "bg-charcoal-100 text-spruce-600 border border-charcoal-200"
              )}
            >
              {item.badge}
            </span>
          )}
        </div>
        <span className="block truncate text-[11px] text-spruce-mist font-normal mt-0.5 leading-snug">
          {item.detail}
        </span>
      </div>
      <div
        className={cn(
          "flex items-center gap-1.5 transition-opacity shrink-0",
          isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
        )}
      >
        <span className="text-[10px] text-spruce-400 font-medium tracking-wide">Jump</span>
        <kbd className="inline-flex size-4.5 items-center justify-center rounded-[2px] border border-charcoal-100 bg-pure-white text-[10px] font-mono text-spruce-700 shadow-2xs">
          ↵
        </kbd>
      </div>
    </button>
  );
}
