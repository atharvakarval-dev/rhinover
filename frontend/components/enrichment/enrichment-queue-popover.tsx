"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  ChevronRight,
  ChevronDown,
  Building2,
  User,
  Play,
  CheckCircle2,
  Clock,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import {
  useEnrichmentQueueQuery,
  useRunPendingEnrichmentMutation,
} from "@/hooks/http-api/enrichment/useEnrichmentApi";
import {
  EnrichmentQueueRow,
  EnrichmentScheduledRow,
} from "@/services/enrichment/enrichment-service";

export function EnrichmentQueuePopover() {
  const [open, setOpen] = useState(false);
  const [scheduledOpen, setScheduledOpen] = useState(false);
  const { data: queue } = useEnrichmentQueueQuery();
  const runPendingMutation = useRunPendingEnrichmentMutation();

  const rows = queue?.rows ?? [];
  const total = queue?.total ?? 0;
  const scheduled = queue?.scheduled ?? [];
  const scheduledTotal = queue?.scheduledTotal ?? 0;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={cn(
            "relative h-8 gap-2 px-3 text-xs font-medium transition-colors",
            total > 0
              ? "border-primary/40 bg-primary/5 text-primary hover:bg-primary/10"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <span className="relative flex h-2 w-2">
            {total > 0 && (
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
            )}
            <span
              className={cn(
                "relative inline-flex h-2 w-2 rounded-full",
                total > 0 ? "bg-primary" : "bg-muted-foreground/40",
              )}
            />
          </span>
          <Sparkles className="size-3.5" />
          <span>{total > 0 ? `Enriching ${total}` : "Enriching"}</span>
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-84 sm:w-96 p-0 shadow-lg border-border"
      >
        <div className="flex items-center justify-between border-b px-4 py-3 bg-muted/30">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-primary" />
            <span className="text-sm font-semibold">Automated Enrichment</span>
            {total > 0 && (
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                {total}
              </span>
            )}
          </div>
          <Button
            size="sm"
            variant="ghost"
            className="h-7 gap-1 px-2 text-xs"
            disabled={runPendingMutation.isPending}
            onClick={() => runPendingMutation.mutate()}
          >
            {runPendingMutation.isPending ? (
              <Loader2 className="size-3 animate-spin" />
            ) : (
              <Play className="size-3" />
            )}
            <span>Enrich All</span>
          </Button>
        </div>

        {rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-6 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
              <CheckCircle2 className="size-5 text-muted-foreground" />
            </div>
            <p className="mt-2 text-sm font-medium">All caught up</p>
            <p className="mt-1 text-xs text-muted-foreground max-w-[220px]">
              New companies and contacts are enriched automatically with logos, avatars, and job titles.
            </p>
          </div>
        ) : (
          <div className="max-h-72 divide-y overflow-y-auto">
            {rows.map((row) => (
              <QueueRowItem key={row.id} row={row} onSelect={() => setOpen(false)} />
            ))}
          </div>
        )}

        {scheduledTotal > 0 && (
          <Collapsible
            open={scheduledOpen}
            onOpenChange={setScheduledOpen}
            className="border-t bg-muted/10"
          >
            <CollapsibleTrigger className="flex w-full items-center justify-between px-4 py-2.5 text-xs text-muted-foreground hover:bg-muted/30">
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5" />
                <span>
                  {scheduledTotal === 1
                    ? "1 record scheduled for later look"
                    : `${scheduledTotal} records scheduled for later look`}
                </span>
              </span>
              <ChevronDown
                className={cn(
                  "size-3.5 transition-transform",
                  scheduledOpen && "rotate-180",
                )}
              />
            </CollapsibleTrigger>
            <CollapsibleContent className="max-h-48 divide-y overflow-y-auto border-t bg-background">
              {scheduled.map((item) => (
                <ScheduledRowItem
                  key={item.id}
                  item={item}
                  onSelect={() => setOpen(false)}
                />
              ))}
            </CollapsibleContent>
          </Collapsible>
        )}
      </PopoverContent>
    </Popover>
  );
}

function QueueRowItem({
  row,
  onSelect,
}: {
  row: EnrichmentQueueRow;
  onSelect: () => void;
}) {
  const isCompany = row.subject.kind === "company";
  const href = isCompany
    ? `/companies/${row.subject.id}`
    : `/contacts/${row.subject.id}`;

  const stateColors = {
    running: "bg-blue-500",
    queued: "bg-muted-foreground/40",
    failed: "bg-destructive",
  };

  const imageSrc =
    row.subject.kind === "company"
      ? row.subject.logoUrl || undefined
      : row.subject.imageUrl || undefined;

  return (
    <Link
      href={href}
      onClick={onSelect}
      className="group flex items-center gap-3 px-4 py-2.5 hover:bg-muted/40 transition-colors"
    >
      <Avatar className="size-8 rounded-md border shrink-0">
        <AvatarImage
          src={imageSrc}
          alt={row.subject.name}
          className={isCompany ? "object-contain p-0.5" : undefined}
        />
        <AvatarFallback className="rounded-md text-[10px] bg-muted">
          {isCompany ? (
            <Building2 className="size-3.5 text-muted-foreground" />
          ) : (
            <User className="size-3.5 text-muted-foreground" />
          )}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <p className="truncate text-xs font-medium text-foreground">
          {row.subject.name}
        </p>
        <p
          className={cn(
            "truncate text-[11px]",
            row.state === "failed" ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {row.line}
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span
          className={cn(
            "h-2 w-2 rounded-full",
            stateColors[row.state],
            row.state === "running" && "animate-pulse",
          )}
        />
        <ChevronRight className="size-3.5 text-muted-foreground/50 group-hover:text-foreground transition-colors" />
      </div>
    </Link>
  );
}

function ScheduledRowItem({
  item,
  onSelect,
}: {
  item: EnrichmentScheduledRow;
  onSelect: () => void;
}) {
  const isCompany = item.subject.kind === "company";
  const href = isCompany
    ? `/companies/${item.subject.id}`
    : `/contacts/${item.subject.id}`;

  const imageSrc =
    item.subject.kind === "company"
      ? item.subject.logoUrl || undefined
      : item.subject.imageUrl || undefined;

  return (
    <Link
      href={href}
      onClick={onSelect}
      className="flex items-center gap-3 px-4 py-2 hover:bg-muted/40 transition-colors text-xs"
    >
      <Avatar className="size-6 rounded-md border shrink-0">
        <AvatarImage
          src={imageSrc}
          alt={item.subject.name}
          className={isCompany ? "object-contain p-0.5" : undefined}
        />
        <AvatarFallback className="rounded-md text-[9px] bg-muted">
          {isCompany ? (
            <Building2 className="size-2.5 text-muted-foreground" />
          ) : (
            <User className="size-2.5 text-muted-foreground" />
          )}
        </AvatarFallback>
      </Avatar>
      <span className="flex-1 truncate font-medium text-foreground">
        {item.subject.name}
      </span>
      <span className="text-[11px] text-muted-foreground shrink-0">
        {item.due}
      </span>
    </Link>
  );
}
