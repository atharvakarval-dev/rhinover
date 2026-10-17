"use client";

import { useState } from "react";
import {
  Activity,
  CalendarDays,
  Mail,
  MessageSquareText,
  Pin,
  Phone,
  PhoneIncoming,
  PhoneOutgoing,
  Clock,
  Volume2,
  Bell,
  BellOff,
  Plus,
} from "lucide-react";
import { useParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useActivityTimelineApi } from "@/hooks/http-api/activities/useActivityTimelineApi";
import { formatDuration, getStatusBadgeStyle } from "@/components/modals/call-log-detail-modal";
import { cn } from "@/lib/utils";
import type {
  TimelineKind,
  TimelineRecordType,
} from "@/services/activities/timeline-types";

const getFormattedTitle = (
  title: string,
  kind: string,
  isCall: boolean,
  isIncoming: boolean
) => {
  if (isCall) return isIncoming ? "Inbound Phone Call" : "Outbound Phone Call";
  if (title === "Move") return "Pipeline Stage Changed";
  if (title === "Update") return "Deal Updated";
  if (title === "Create") return "Deal Created";
  if (title === "Note") return "Internal Note Added";
  if (title === "Task") return "Task Scheduled";
  return title;
};

const getFormattedDescription = (title: string, desc?: string) => {
  if (!desc) return null;
  const trimmed = desc.trim();
  if (
    trimmed === title ||
    trimmed === "Move" ||
    trimmed === "Update" ||
    trimmed === "Create"
  ) {
    if (title === "Move") return "Deal transitioned across pipeline stages";
    if (title === "Update") return "Properties updated on opportunity record";
    if (title === "Create") return "Opportunity record initialized in CRM";
    return null;
  }
  return trimmed;
};

interface ActivitiesTabProps {
  trackableType?: TimelineRecordType;
  recordId?: number;
  recordName?: string;
  phoneNumber?: string;
}

export default function ActivitiesTab({
  trackableType = "Deal",
  recordId,
  recordName,
  phoneNumber,
}: ActivitiesTabProps) {
  const { id } = useParams<{ id: string }>();
  const trackableId = recordId ?? Number(id);
  const [types, setTypes] = useState<TimelineKind[]>([
    "activity",
    "email",
    "note",
    "task",
  ]);

  const timeline = useActivityTimelineApi({
    take: 30,
    trackableType,
    trackableId,
    types: types.join(","),
  });

  const items = timeline.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <section
      className="space-y-4"
      aria-label={`${trackableType} activity timeline`}
    >
      {/* Sleek Timeline Filter Strip */}
      <div className="flex items-center justify-between pb-3 border-b border-charcoal-100 text-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-semibold text-spruce-400 uppercase tracking-wider mr-1">
            Filter:
          </span>
          <button
            type="button"
            onClick={() => setTypes(["activity", "email", "note", "task"])}
            className={cn(
              "px-2.5 py-1 rounded-[4px] text-xs font-medium transition-colors border cursor-pointer",
              types.length === 4
                ? "bg-spruce-900 text-pure-white border-spruce-900 shadow-xs"
                : "bg-pure-white text-spruce-600 border-charcoal-200 hover:bg-charcoal-mist hover:text-spruce-900"
            )}
          >
            All Events ({items.length})
          </button>
          <button
            type="button"
            onClick={() => setTypes(["activity"])}
            className={cn(
              "px-2.5 py-1 rounded-[4px] text-xs font-medium transition-colors border flex items-center gap-1 cursor-pointer",
              types.length === 1 && types[0] === "activity"
                ? "bg-spruce-900 text-pure-white border-spruce-900 shadow-xs"
                : "bg-pure-white text-spruce-600 border-charcoal-200 hover:bg-charcoal-mist hover:text-spruce-900"
            )}
          >
            <Phone className="size-3 text-spruce-500" />
            Calls & Updates
          </button>
          <button
            type="button"
            onClick={() => setTypes(["note"])}
            className={cn(
              "px-2.5 py-1 rounded-[4px] text-xs font-medium transition-colors border flex items-center gap-1 cursor-pointer",
              types.length === 1 && types[0] === "note"
                ? "bg-spruce-900 text-pure-white border-spruce-900 shadow-xs"
                : "bg-pure-white text-spruce-600 border-charcoal-200 hover:bg-charcoal-mist hover:text-spruce-900"
            )}
          >
            <MessageSquareText className="size-3 text-spruce-500" />
            Notes
          </button>
          <button
            type="button"
            onClick={() => setTypes(["task"])}
            className={cn(
              "px-2.5 py-1 rounded-[4px] text-xs font-medium transition-colors border flex items-center gap-1 cursor-pointer",
              types.length === 1 && types[0] === "task"
                ? "bg-spruce-900 text-pure-white border-spruce-900 shadow-xs"
                : "bg-pure-white text-spruce-600 border-charcoal-200 hover:bg-charcoal-mist hover:text-spruce-900"
            )}
          >
            <CalendarDays className="size-3 text-spruce-500" />
            Tasks
          </button>
          <button
            type="button"
            onClick={() => setTypes(["email"])}
            className={cn(
              "px-2.5 py-1 rounded-[4px] text-xs font-medium transition-colors border flex items-center gap-1 cursor-pointer",
              types.length === 1 && types[0] === "email"
                ? "bg-spruce-900 text-pure-white border-spruce-900 shadow-xs"
                : "bg-pure-white text-spruce-600 border-charcoal-200 hover:bg-charcoal-mist hover:text-spruce-900"
            )}
          >
            <Mail className="size-3 text-spruce-500" />
            Emails
          </button>
        </div>

        <span className="text-[11px] text-spruce-400 font-mono hidden sm:inline">
          {items.length} records in timeline
        </span>
      </div>

      {/* Timeline Stream */}
      {timeline.isLoading ? (
        <div className="py-12 flex justify-center">
          <Spinner />
        </div>
      ) : timeline.isError ? (
        <p role="alert" className="text-xs text-rose-600 py-4 text-center">
          Timeline could not be loaded.
        </p>
      ) : items.length === 0 ? (
        <div className="rounded-[6px] border border-dashed border-charcoal-200 p-8 text-center bg-cream-warm/20">
          <Activity className="size-8 text-spruce-400 mx-auto mb-2 opacity-60" />
          <p className="text-xs font-semibold text-spruce-800">No activity logged yet</p>
          <p className="text-[11px] text-spruce-500 mt-0.5">
            Calls, notes, emails, and tasks linked to this record will appear here.
          </p>
        </div>
      ) : (
        <ol className="space-y-3 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-[1px] before:bg-charcoal-200">
          {items.map((item) => {
            const isCall =
              (item.title || "").toLowerCase().includes("call") ||
              (item.title || "").toLowerCase().includes("telephony") ||
              item.metadata?.source === "CallLog" ||
              typeof item.metadata?.callLogId === "number";

            const isIncoming =
              item.metadata?.type === "Incoming" ||
              (item.title || "").toLowerCase().includes("incoming") ||
              (item.title || "").toLowerCase().includes("inbound");

            return (
              <li
                key={item.id}
                className="relative flex items-start gap-3 pl-1 group"
              >
                {/* Timeline Icon Node */}
                <div
                  className={`size-7 rounded-full flex items-center justify-center shrink-0 border z-10 transition-transform ${
                    isCall
                      ? isIncoming
                        ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                        : "bg-blue-50 border-blue-300 text-blue-700"
                      : item.kind === "note"
                      ? "bg-amber-50 border-amber-300 text-amber-700"
                      : item.kind === "task"
                      ? "bg-purple-50 border-purple-300 text-purple-700"
                      : item.kind === "email"
                      ? "bg-sky-50 border-sky-300 text-sky-700"
                      : "bg-charcoal-100 border-charcoal-300 text-spruce-700"
                  }`}
                >
                  {isCall ? (
                    isIncoming ? (
                      <PhoneIncoming className="size-3.5" />
                    ) : (
                      <PhoneOutgoing className="size-3.5" />
                    )
                  ) : item.kind === "note" ? (
                    <MessageSquareText className="size-3.5" />
                  ) : item.kind === "task" ? (
                    <CalendarDays className="size-3.5" />
                  ) : item.kind === "email" ? (
                    <Mail className="size-3.5" />
                  ) : (
                    <Activity className="size-3.5" />
                  )}
                </div>

                {/* Event Card */}
                <div className="min-w-0 flex-1 bg-pure-white rounded-[6px] border border-charcoal-200 p-3 shadow-xs hover:border-spruce-300 transition-colors">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h4 className="text-xs font-semibold text-spruce-950">
                        {getFormattedTitle(item.title, item.kind, isCall, isIncoming)}
                      </h4>

                      {/* Call Outcome Badge */}
                      {Boolean(isCall && item.metadata?.status) && (
                        <span
                          className={`text-[10px] font-semibold px-1.5 py-0.2 rounded border ${
                            getStatusBadgeStyle(
                              String(item.metadata?.status),
                              isIncoming ? "Incoming" : "Outgoing"
                            ).bg
                          }`}
                        >
                          {String(item.metadata?.status)}
                        </span>
                      )}

                      {/* Duration Badge */}
                      {Boolean(isCall && typeof item.metadata?.durationSeconds === "number") && (
                        <span className="text-[10px] font-mono text-spruce-600 flex items-center gap-0.5">
                          <Clock className="size-2.5 text-spruce-400" />
                          {formatDuration(item.metadata?.durationSeconds as number)}
                        </span>
                      )}

                      {item.kind === "note" && item.metadata?.isPinned === true && (
                        <Pin aria-label="Pinned note" className="size-3 text-spruce-800" />
                      )}
                    </div>

                    <time
                      className="text-[11px] font-mono text-spruce-500"
                      dateTime={item.occurredAt}
                    >
                      {new Date(item.occurredAt).toLocaleString(undefined, {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </time>
                  </div>

                  {/* Description / Outcome */}
                  {getFormattedDescription(item.title, item.description) && (
                    <p className="mt-1.5 text-xs text-spruce-700 whitespace-pre-wrap leading-relaxed">
                      {getFormattedDescription(item.title, item.description)}
                    </p>
                  )}

                  {/* Notes snippet for calls */}
                  {Boolean(isCall && typeof item.metadata?.notes === "string" && item.metadata.notes) && (
                    <div className="mt-2 text-xs bg-cream-warm/40 border-l-2 border-spruce-400 pl-2.5 py-1 text-spruce-800 italic">
                      &quot;{String(item.metadata?.notes)}&quot;
                    </div>
                  )}

                  {/* Audio Player for Calls with Recording */}
                  {Boolean(typeof item.metadata?.recordingUrl === "string" && item.metadata.recordingUrl) && (
                    <div className="mt-2.5 p-2 bg-charcoal-50 rounded border border-charcoal-200">
                      <div className="flex items-center gap-1 text-[11px] font-medium text-spruce-700 mb-1">
                        <Volume2 className="size-3 text-emerald-600" />
                        Call Recording
                      </div>
                      <audio
                        controls
                        className="w-full h-7"
                        src={String(item.metadata?.recordingUrl)}
                      />
                    </div>
                  )}

                  {/* Actor details */}
                  {item.actor && (
                    <div className="mt-2 pt-2 border-t border-charcoal-100 flex items-center justify-between text-[11px] text-spruce-500">
                      <span className="flex items-center gap-1.5 font-medium text-spruce-700">
                        <span className="size-4 rounded-full bg-spruce-800 text-pure-white text-[9px] flex items-center justify-center font-bold">
                          {item.actor.firstName?.[0] || 'U'}
                        </span>
                        <span>Logged by {item.actor.firstName} {item.actor.lastName}</span>
                      </span>
                      <span className="text-[10px] uppercase font-mono tracking-wider text-spruce-400 font-semibold">
                        {item.kind}
                      </span>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {/* Pagination button */}
      {timeline.hasNextPage && (
        <div className="pt-2 text-center">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void timeline.fetchNextPage()}
            disabled={timeline.isFetchingNextPage}
            className="text-xs h-7 rounded-[4px] border-charcoal-200 text-spruce-700 cursor-pointer"
          >
            {timeline.isFetchingNextPage ? "Loading…" : "Load older activities"}
          </Button>
        </div>
      )}
    </section>
  );
}
