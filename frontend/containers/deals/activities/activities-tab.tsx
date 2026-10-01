"use client";

import { useState, type FormEvent } from "react";

import {
  Activity,
  CalendarDays,
  Mail,
  MessageSquareText,
  Pin,
  Phone,
} from "lucide-react";
import { useParams } from "next/navigation";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useActivityFollowApi } from "@/hooks/http-api/activities/useActivityFollowApi";
import { useActivityTimelineApi } from "@/hooks/http-api/activities/useActivityTimelineApi";
import { useCreateInteractionApi } from "@/hooks/http-api/activities/useCreateInteractionApi";
import type {
  TimelineKind,
  TimelineRecordType,
} from "@/services/activities/timeline-types";

const interactionSchema = z.object({
  type: z.enum(["Call", "Meeting"]),
  subject: z.string().trim().min(1, "Enter a subject."),
  outcome: z.string().trim().min(1, "Enter an outcome."),
  durationSeconds: z.coerce.number().int().min(0).max(86400),
  recordingUrl: z.union([
    z.literal(""),
    z
      .string()
      .url()
      .refine((value) => /^https?:\/\//i.test(value)),
  ]),
  notes: z.string().optional(),
});

const kindLabels: Record<TimelineKind, string> = {
  activity: "Activity",
  email: "Email",
  note: "Note",
  task: "Task",
};

const kindIcons = {
  activity: Activity,
  email: Mail,
  note: MessageSquareText,
  task: CalendarDays,
} satisfies Record<TimelineKind, typeof Activity>;

interface ActivitiesTabProps {
  trackableType?: TimelineRecordType;
  recordId?: number;
}

export default function ActivitiesTab({
  trackableType = "Deal",
  recordId,
}: ActivitiesTabProps) {
  const { id } = useParams<{ id: string }>();
  const trackableId = recordId ?? Number(id);
  const [types, setTypes] = useState<TimelineKind[]>([
    "activity",
    "email",
    "note",
    "task",
  ]);
  const [formError, setFormError] = useState<string | null>(null);
  const timeline = useActivityTimelineApi({
    take: 25,
    trackableType,
    trackableId,
    types: types.join(","),
  });
  const createInteraction = useCreateInteractionApi();
  const follow = useActivityFollowApi({
    trackableType,
    trackableId,
  });

  async function submitInteraction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const parsed = interactionSchema.safeParse(values);
    if (!parsed.success) {
      setFormError(
        parsed.error.issues[0]?.message ?? "Check the activity details.",
      );
      return;
    }

    setFormError(null);
    createInteraction.mutate(
      {
        ...parsed.data,
        trackableType,
        trackableId,
        durationSeconds: parsed.data.durationSeconds,
        ...(parsed.data.recordingUrl
          ? { recordingUrl: parsed.data.recordingUrl }
          : {}),
      },
      {
        onSuccess: () => form.reset(),
        onError: () => setFormError("The call or meeting could not be logged."),
      },
    );
  }

  const items = timeline.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <section
      className="space-y-4"
      aria-label={`${trackableType} activity timeline`}
    >
      <Button
        type="button"
        variant="outline"
        onClick={() =>
          follow.update.mutate({
            follow: follow.data?.isFollowing !== true,
          })
        }
        disabled={follow.isLoading || follow.update.isPending}
      >
        {follow.data?.isFollowing ? "Unfollow record" : "Follow record"}
      </Button>
      <form
        onSubmit={submitInteraction}
        className="grid gap-3 rounded-md border p-4 sm:grid-cols-2"
      >
        <label className="grid gap-1 text-sm">
          Type
          <select
            name="type"
            defaultValue="Call"
            className="rounded border bg-background p-2"
          >
            <option value="Call">Call</option>
            <option value="Meeting">Meeting</option>
          </select>
        </label>
        <label className="grid gap-1 text-sm">
          Subject
          <input
            name="subject"
            required
            className="rounded border bg-background p-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          Outcome
          <input
            name="outcome"
            required
            className="rounded border bg-background p-2"
          />
        </label>
        <label className="grid gap-1 text-sm">
          Duration (seconds)
          <input
            name="durationSeconds"
            type="number"
            min="0"
            max="86400"
            defaultValue="0"
            className="rounded border bg-background p-2"
          />
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          Recording link
          <input
            name="recordingUrl"
            type="url"
            className="rounded border bg-background p-2"
          />
        </label>
        <label className="grid gap-1 text-sm sm:col-span-2">
          Notes
          <textarea
            name="notes"
            rows={2}
            className="rounded border bg-background p-2"
          />
        </label>
        {formError && (
          <p className="text-sm text-destructive sm:col-span-2" role="alert">
            {formError}
          </p>
        )}
        <div className="sm:col-span-2">
          <Button type="submit" disabled={createInteraction.isPending}>
            {createInteraction.isPending ? "Saving…" : "Log call or meeting"}
          </Button>
        </div>
      </form>

      <div className="flex flex-wrap gap-2" aria-label="Filter timeline types">
        {(Object.keys(kindLabels) as TimelineKind[]).map((kind) => (
          <Button
            key={kind}
            type="button"
            size="sm"
            variant={types.includes(kind) ? "default" : "outline"}
            aria-pressed={types.includes(kind)}
            onClick={() =>
              setTypes((current) =>
                current.includes(kind)
                  ? current.filter((value) => value !== kind)
                  : [...current, kind],
              )
            }
          >
            {kindLabels[kind]}
          </Button>
        ))}
      </div>

      {timeline.isLoading ? (
        <Spinner variant="center" />
      ) : timeline.isError ? (
        <p role="alert" className="text-sm text-destructive">
          Timeline could not be loaded.
        </p>
      ) : items.length === 0 ? (
        <p className="rounded-md border p-6 text-center text-sm text-muted-foreground">
          No matching activity yet.
        </p>
      ) : (
        <ol className="space-y-3">
          {items.map((item) => {
            const Icon =
              item.kind === "activity"
                ? item.title === "Call"
                  ? Phone
                  : CalendarDays
                : kindIcons[item.kind];
            return (
              <li key={item.id} className="flex gap-3 rounded-md border p-3">
                <Icon
                  aria-hidden="true"
                  className="mt-1 size-4 shrink-0 text-muted-foreground"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="flex items-center gap-2 font-medium">
                      {item.title}
                      {item.kind === "note" &&
                        item.metadata?.isPinned === true && (
                          <Pin
                            aria-label="Pinned note"
                            className="size-3 text-primary"
                          />
                        )}
                    </h3>
                    <time
                      className="text-xs text-muted-foreground"
                      dateTime={item.occurredAt}
                    >
                      {new Date(item.occurredAt).toLocaleString()}
                    </time>
                  </div>
                  {item.description && (
                    <p className="mt-1 whitespace-pre-wrap text-sm">
                      {item.description}
                    </p>
                  )}
                  {item.kind === "note" &&
                    Array.isArray(item.metadata?.tags) && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {item.metadata.tags
                          .filter(
                            (tag): tag is string => typeof tag === "string",
                          )
                          .map((tag) => (
                            <span
                              key={`${item.id}-${tag}`}
                              className="rounded-full bg-muted px-2 py-0.5 text-xs"
                            >
                              {tag}
                            </span>
                          ))}
                      </div>
                    )}
                  {item.actor && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.actor.firstName} {item.actor.lastName}
                    </p>
                  )}
                  {typeof item.metadata?.recordingUrl === "string" &&
                    item.metadata.recordingUrl && (
                      <a
                        className="mt-2 inline-block text-sm underline"
                        href={item.metadata.recordingUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open recording
                      </a>
                    )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {timeline.hasNextPage && (
        <Button
          type="button"
          variant="outline"
          onClick={() => void timeline.fetchNextPage()}
          disabled={timeline.isFetchingNextPage}
        >
          {timeline.isFetchingNextPage ? "Loading…" : "Load older activity"}
        </Button>
      )}
    </section>
  );
}
