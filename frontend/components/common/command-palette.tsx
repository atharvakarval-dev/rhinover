"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import {
  Building2,
  Contact,
  Handshake,
  Search,
  Settings,
  Sparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { api } from "@/config/http-api/http-api";

interface SearchRecord {
  id: number;
  firstName?: string;
  lastName?: string;
  email?: string;
  name?: string;
  domain?: string;
}
interface RecentRecord {
  id: number;
  objectType: "contact" | "company" | "deal";
  recordId: number;
  record: { id: number; name: string; detail: string };
}
interface SearchResponse {
  contacts: SearchRecord[];
  companies: SearchRecord[];
  deals: SearchRecord[];
}
interface PaletteItem {
  label: string;
  detail: string;
  href: string;
  icon: typeof Contact;
}

const staticActions: PaletteItem[] = [
  {
    label: "Open Contacts",
    detail: "Go to contacts",
    href: "/contacts",
    icon: Contact,
  },
  {
    label: "Open Companies",
    detail: "Go to companies",
    href: "/companies",
    icon: Building2,
  },
  {
    label: "Open Deals",
    detail: "Go to deals",
    href: "/deals",
    icon: Handshake,
  },
  {
    label: "Open Tasks",
    detail: "Go to tasks",
    href: "/tasks",
    icon: Sparkles,
  },
  {
    label: "Property settings",
    detail: "Manage custom properties",
    href: "/settings/properties",
    icon: Settings,
  },
  {
    label: "Saved views",
    detail: "Manage record filters and columns",
    href: "/settings/views",
    icon: Settings,
  },
  {
    label: "Integration settings",
    detail: "Manage connected accounts",
    href: "/settings/integrations",
    icon: Settings,
  },
];

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResponse>({
    contacts: [],
    companies: [],
    deals: [],
  });
  const [recent, setRecent] = useState<RecentRecord[]>([]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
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
    if (!open || query.trim().length < 2) {
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      api
        .get<SearchResponse>("search", {
          params: { q: query.trim() },
          signal: controller.signal,
        })
        .then(({ data }) => setResults(data))
        .catch(() => undefined);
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

  const records = useMemo(
    () => [
      ...results.contacts.map((record) => ({
        label: `${record.firstName ?? ""} ${record.lastName ?? ""}`.trim(),
        detail: record.email ?? "Contact",
        href: `/contacts/${record.id}`,
        icon: Contact,
      })),
      ...results.companies.map((record) => ({
        label: record.name ?? "Company",
        detail: record.domain ?? "Company",
        href: `/companies/${record.id}`,
        icon: Building2,
      })),
      ...results.deals.map((record) => ({
        label: record.name ?? "Deal",
        detail: "Deal",
        href: `/deals/${record.id}`,
        icon: Handshake,
      })),
    ],
    [results],
  );

  const choose = (item: PaletteItem) => {
    close();
    router.push(item.href);
  };

  const filteredActions = staticActions.filter((item) =>
    `${item.label} ${item.detail}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  const items =
    query.trim().length >= 2 ? [...records, ...filteredActions] : staticActions;
  const recentItems: PaletteItem[] = recent.map((item) => ({
    label: item.record.name || `${item.objectType} #${item.recordId}`,
    detail: item.record.detail || `Recently viewed ${item.objectType}`,
    href: `/${item.objectType === "contact" ? "contacts" : item.objectType === "company" ? "companies" : "deals"}/${item.recordId}`,
    icon:
      item.objectType === "contact"
        ? Contact
        : item.objectType === "company"
          ? Building2
          : Handshake,
  }));

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        type="button"
        className="flex items-center gap-2 rounded-full border border-charcoal-100 bg-pure-white px-3.5 py-1.5 text-xs text-spruce-mist hover:text-spruce-900 hover:border-spruce-700/40 hover:shadow-[0_0_0_4px_#abffae] transition-all cursor-pointer font-[475]"
      >
        <Search className="size-3.5 text-spruce-mist" />
        <span className="hidden sm:inline">Search records, actions…</span>
        <kbd className="rounded-[2px] bg-charcoal-mist border border-charcoal-100 px-1.5 py-0.5 text-[10px] text-spruce-mist font-mono">
          ⌘K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="top-[18%] translate-y-0 p-0 sm:max-w-xl rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none"
          showCloseButton={false}
        >
          <DialogHeader className="sr-only">
            <DialogTitle>Search and quick actions</DialogTitle>
            <DialogDescription>
              Search CRM records or open a workspace page.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-3 border-b border-charcoal-100 px-4 py-1">
            <Search className="size-4 text-spruce-mist" />
            <Input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search records, settings, and actions…"
              className="border-0 shadow-none focus-visible:shadow-none bg-transparent text-spruce-900 font-[475]"
            />
            <kbd className="rounded-[2px] border border-charcoal-100 bg-charcoal-mist px-1.5 py-0.5 text-[10px] text-spruce-mist font-mono">
              ESC
            </kbd>
          </div>
          <div className="max-h-[60vh] overflow-y-auto p-2">
            {items.length > 0 ? (
              items.map((item) => (
                <PaletteButton key={item.href} item={item} onChoose={choose} />
              ))
            ) : (
              <p className="px-3 py-8 text-center text-sm text-spruce-mist font-[475]">
                No matching records
              </p>
            )}
            {!query.trim() && recentItems.length > 0 && (
              <>
                <p className="px-3 pb-1 pt-3 text-[11px] font-[475] uppercase tracking-wider text-spruce-mist">
                  Recently viewed
                </p>
                {recentItems.slice(0, 8).map((item, index) => (
                  <PaletteButton
                    key={`${item.href}-${index}`}
                    item={item}
                    onChoose={choose}
                  />
                ))}
              </>
            )}
          </div>
          <div className="border-t border-charcoal-100 px-4 py-2.5 text-xs text-spruce-mist bg-charcoal-mist/50">
            Use <span className="text-spruce-900 font-mono">Ctrl+K</span> or <span className="text-spruce-900 font-mono">⌘K</span> to open search
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function PaletteButton({
  item,
  onChoose,
}: {
  item: PaletteItem;
  onChoose: (item: PaletteItem) => void;
}) {
  const Icon = item.icon;
  return (
    <Button
      variant="ghost"
      className="h-auto w-full justify-start gap-3 px-3 py-2 text-left rounded-[2px] hover:bg-charcoal-mist text-spruce-900 font-[475]"
      onClick={() => onChoose(item)}
    >
      <Icon className="size-4 shrink-0 text-spruce-500" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm text-spruce-900">{item.label}</span>
        <span className="block truncate text-xs text-spruce-mist font-normal">
          {item.detail}
        </span>
      </span>
    </Button>
  );
}
