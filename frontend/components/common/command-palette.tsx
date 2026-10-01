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
        .get<SearchResponse>("/search", {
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
      .get<RecentRecord[]>("/search/recent")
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
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        className="top-[20%] translate-y-0 p-0 sm:max-w-xl"
        showCloseButton={false}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Search and quick actions</DialogTitle>
          <DialogDescription>
            Search CRM records or open a workspace page.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-3 border-b px-4">
          <Search className="size-4 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search records, settings, and actions…"
            className="border-0 shadow-none focus-visible:ring-0"
          />
          <kbd className="rounded border px-1.5 text-xs text-muted-foreground">
            ESC
          </kbd>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-2">
          {items.length > 0 ? (
            items.map((item) => (
              <PaletteButton key={item.href} item={item} onChoose={choose} />
            ))
          ) : (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              No matching records
            </p>
          )}
          {!query.trim() && recentItems.length > 0 && (
            <>
              <p className="px-3 pb-1 pt-3 text-xs font-medium uppercase text-muted-foreground">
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
        <div className="border-t px-4 py-2 text-xs text-muted-foreground">
          Use Ctrl+K or ⌘K to open search
        </div>
      </DialogContent>
    </Dialog>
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
      className="h-auto w-full justify-start gap-3 px-3 py-2 text-left"
      onClick={() => onChoose(item)}
    >
      <Icon className="size-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1">
        <span className="block truncate">{item.label}</span>
        <span className="block truncate text-xs font-normal text-muted-foreground">
          {item.detail}
        </span>
      </span>
    </Button>
  );
}
