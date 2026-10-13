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
import { useActivityFollowApi } from "@/hooks/http-api/activities/useActivityFollowApi";
import { useActivityTimelineApi } from "@/hooks/http-api/activities/useActivityTimelineApi";
import { LogCallModal } from "@/components/modals/log-call-modal";
import { formatDuration, getStatusBadgeStyle } from "@/components/modals/call-log-detail-modal";
import type {
  TimelineKind,
  TimelineRecordType,
} from "@/services/activities/timeline-types";

const kindLabels: Record<TimelineKind, string> = {
  activity: "Activity & Calls",
  email: "Emails",
  note: "Notes",
  task: "Tasks",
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
  const [isLogCallOpen, setIsLogCallOpen] = useState(false);

  const timeline = useActivityTimelineApi({
    take: 30,
    trackableType,
    trackableId,
    types: types.join(","),
  });

  const follow = useActivityFollowApi({
    trackableType,
    trackableId,
  });

  const items = timeline.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <section
      className="space-y-4"
      aria-label={`${trackableType} activity timeline`}
    >
      {/* Top Action & Follow Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pb-2 border-b border-charcoal-100">
        {/* Timeline Filters */}
        <div className="flex flex-wrap items-center gap-1.5" aria-label="Filter timeline types">
          {(Object.keys(kindLabels) as TimelineKind[]).map((kind) => {
            const isSelected = types.includes(kind);
            return (
              <button
                key={kind}
                type="button"
                onClick={() =>
                  setTypes((current) =>
                    current.includes(kind)
                      ? current.filter((value) => value !== kind)
                      : [...current, kind],
                  )
                }
                className={`text-xs px-2.5 py-1 rounded-[4px] font-medium transition-colors border ${
                  isSelected
                    ? "bg-spruce-900 text-pure-white border-spruce-900 shadow-xs"
                    : "bg-pure-white text-spruce-600 border-charcoal-200 hover:border-spruce-600 hover:text-spruce-900"
                }`}
              >
                {kindLabels[kind]}
              </button>
            );
          })}
        </div>

        {/* Action Controls: Follow & Quick Call */}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setIsLogCallOpen(true)}
            className="h-7 text-xs px-2.5 rounded-[4px] border-charcoal-200 hover:border-spruce-700 hover:bg-cream-warm font-medium text-spruce-900 flex items-center gap-1"
          >
            <Phone className="size-3 text-emerald-600" />
            Log Call
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              follow.update.mutate({
                follow: follow.data?.isFollowing !== true,
              })
            }
            disabled={follow.isLoading || follow.update.isPending}
            className={`h-7 text-xs px-2.5 rounded-[4px] border font-medium flex items-center gap-1 transition-colors ${
              follow.data?.isFollowing
                ? "bg-spruce-100/70 border-spruce-300 text-spruce-900 hover:bg-spruce-200/70"
                : "border-charcoal-200 text-spruce-700 hover:text-spruce-900 hover:bg-charcoal-50"
            }`}
          >
            {follow.data?.isFollowing ? (
              <>
                <BellOff className="size-3 text-spruce-700" />
                Following
              </>
            ) : (
              <>
                <Bell className="size-3 text-spruce-500" />
                Follow record
              </>
            )}
          </Button>
        </div>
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
              item.title.toLowerCase().includes("call") ||
              item.title.toLowerCase().includes("telephony") ||
              item.metadata?.source === "CallLog" ||
              typeof item.metadata?.callLogId === "number";

            const isIncoming =
              item.metadata?.type === "Incoming" ||
              item.title.toLowerCase().includes("incoming") ||
              item.title.toLowerCase().includes("inbound");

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
                        {item.title}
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
                  {item.description && (
                    <p className="mt-1.5 text-xs text-spruce-700 whitespace-pre-wrap leading-relaxed">
                      {item.description}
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
                    <p className="mt-2 text-[10px] text-spruce-500 font-medium">
                      Logged by {item.actor.firstName} {item.actor.lastName}
                    </p>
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
            className="text-xs h-7 rounded-[4px] border-charcoal-200 text-spruce-700"
          >
            {timeline.isFetchingNextPage ? "Loading…" : "Load older activities"}
          </Button>
        </div>
      )}

      {/* Quick Log Call Modal */}
      <LogCallModal
        open={isLogCallOpen}
        onClose={() => setIsLogCallOpen(false)}
        defaultValues={{
          dealId: trackableType === "Deal" ? trackableId : undefined,
          leadId: trackableType === ("Lead" as any) ? trackableId : undefined,
          contactId: trackableType === "Contact" ? trackableId : undefined,
          dealName: recordName,
          phoneNumber,
        }}
      />
    </section>
  );
}
