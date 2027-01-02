"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  Clock,
  Video,
  MapPin,
  Users,
  Plus,
  RefreshCw,
  ExternalLink,
  Trash2,
  CalendarCheck,
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  useRecordMeetingsQuery,
  useSyncCalendarMutation,
  useCreateMeetingMutation,
  useDeleteMeetingMutation,
} from "@/hooks/http-api/calendar/useCalendarApi";

interface MeetingsTabProps {
  recordType: "contact" | "company" | "deal" | "lead";
  recordId: number;
  recipientEmail?: string;
  recipientName?: string;
}

const getShortTzLabel = (timeZone: string, date: Date = new Date()): string => {
  try {
    const parts = new Intl.DateTimeFormat("en-IN", {
      timeZone,
      timeZoneName: "short",
    }).formatToParts(date);
    return parts.find((p) => p.type === "timeZoneName")?.value || timeZone;
  } catch {
    return timeZone;
  }
};

export const MeetingsTab: React.FC<MeetingsTabProps> = ({
  recordType,
  recordId,
  recipientEmail,
  recipientName,
}) => {
  const {
    data: meetings,
    isLoading,
    isError,
    refetch,
  } = useRecordMeetingsQuery(recordType, recordId);
  const syncMutation = useSyncCalendarMutation();
  const createMutation = useCreateMeetingMutation();
  const deleteMutation = useDeleteMeetingMutation();

  const timeZone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata";
    } catch {
      return "Asia/Kolkata";
    }
  }, []);
  const tzShort = useMemo(() => getShortTzLabel(timeZone), [timeZone]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState(
    recipientName ? `Meeting with ${recipientName}` : "Discovery Call",
  );
  const [description, setDescription] = useState("");
  const [conferenceUrl, setConferenceUrl] = useState("");
  const [location, setLocation] = useState("");
  const [startsAt, setStartsAt] = useState(() => {
    const d = new Date(Date.now() + 86400 * 1000);
    d.setMinutes(0, 0, 0);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  });
  const [endsAt, setEndsAt] = useState(() => {
    const d = new Date(Date.now() + 86400 * 1000 + 3600 * 1000);
    d.setMinutes(0, 0, 0);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  });
  const [attendeesInput, setAttendeesInput] = useState(recipientEmail || "");

  const handleCreateMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !startsAt || !endsAt) return;

    const emails = attendeesInput
      .split(/[,;\s]+/)
      .map((e) => e.trim().toLowerCase())
      .filter((e) => e.includes("@"));

    createMutation.mutate(
      {
        title,
        description,
        conferenceUrl: conferenceUrl || undefined,
        location: location || undefined,
        startsAt: new Date(startsAt).toISOString(),
        endsAt: new Date(endsAt).toISOString(),
        contactId: recordType === "contact" ? recordId : undefined,
        companyId: recordType === "company" ? recordId : undefined,
        leadId: recordType === "lead" ? recordId : undefined,
        dealId: recordType === "deal" ? recordId : undefined,
        attendeeEmails: emails,
      },
      {
        onSuccess: () => {
          setIsModalOpen(false);
        },
      },
    );
  };

  return (
    <div className="space-y-4">
      {/* Header action bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-charcoal-100">
        <div>
          <div className="flex items-center gap-2">
            <CalendarDays className="size-4 text-emerald-600" />
            <h3 className="text-sm font-semibold text-spruce-950 font-display">
              Synchronized Meetings
            </h3>
          </div>
          <p className="text-xs text-spruce-500 mt-0.5">
            Meetings synced automatically from Google Calendar and Microsoft Outlook accounts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => syncMutation.mutate()}
            disabled={syncMutation.isPending}
            className="h-8 text-xs flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
          >
            <RefreshCw
              className={`size-3.5 ${
                syncMutation.isPending ? "animate-spin text-emerald-700" : "text-spruce-600"
              }`}
            />
            {syncMutation.isPending ? "Syncing..." : "Sync Calendar"}
          </Button>

          <Button
            size="sm"
            onClick={() => setIsModalOpen(true)}
            className="h-8 text-xs bg-emerald-700 hover:bg-emerald-800 text-white flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
          >
            <Plus className="size-3.5" />
            Schedule Meeting
          </Button>
        </div>
      </div>

      {/* Meetings List */}
      {isLoading ? (
        <div className="py-12 flex justify-center">
          <Spinner variant="center" />
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="py-10 px-6 rounded-[2px] border border-rose-200 bg-rose-50/70 text-center space-y-2.5"
        >
          <AlertCircle className="size-7 text-rose-600 mx-auto" />
          <p className="text-xs font-semibold text-rose-900">
            Could not load meetings.
          </p>
          <p className="text-xs text-rose-700 max-w-sm mx-auto">
            The server returned an error while fetching calendar events for this record.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            className="h-8 text-xs border-rose-300 text-rose-900 hover:bg-rose-100 cursor-pointer"
          >
            Retry
          </Button>
        </div>
      ) : !meetings || meetings.length === 0 ? (
        <div className="py-12 px-6 rounded-[2px] border border-dashed border-charcoal-200 text-center bg-charcoal-mist/20">
          <CalendarCheck className="size-8 text-spruce-400 mx-auto mb-2 opacity-60" />
          <p className="text-xs font-semibold text-spruce-900">No Meetings Found</p>
          <p className="text-xs text-spruce-500 mt-1 max-w-sm mx-auto">
            No calendar events are linked to this record yet. Click "Sync Calendar" to pull existing
            meetings or "Schedule Meeting" to log an interaction.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {meetings.map((meeting) => {
            const startDate = new Date(meeting.startsAt);
            const endDate = new Date(meeting.endsAt);
            const isUpcoming = endDate.getTime() >= Date.now();

            return (
              <div
                key={meeting.id}
                className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 hover:border-spruce-300 transition-all space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-[2px] uppercase ${
                          isUpcoming
                            ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                            : "bg-charcoal-mist text-spruce-600 border border-charcoal-200"
                        }`}
                      >
                        {isUpcoming ? "Upcoming Meeting" : "Past Event"}
                      </span>
                      <span className="text-[10px] font-mono text-spruce-400 uppercase">
                        {meeting.provider}
                      </span>
                    </div>

                    <h4 className="text-sm font-semibold text-spruce-950 font-display">
                      {meeting.title || "Untitled Meeting"}
                    </h4>

                    {meeting.description && (
                      <p className="text-xs text-spruce-600 line-clamp-2 leading-relaxed">
                        {meeting.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    {meeting.conferenceUrl && (
                      <a
                        href={meeting.conferenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-[2px] transition-colors"
                      >
                        <Video className="size-3 text-emerald-700" />
                        Join Call
                        <ExternalLink className="size-2.5 opacity-60 ml-0.5" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteMutation.mutate(meeting.id)}
                      disabled={deleteMutation.isPending}
                      className="p-1.5 text-spruce-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                      title="Remove meeting"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-y-2 gap-x-4 pt-2 border-t border-charcoal-50 text-xs text-spruce-600">
                  <div className="flex items-center gap-1.5">
                    <Clock className="size-3 text-spruce-400" />
                    <span className="font-medium text-spruce-900">
                      {format(startDate, "EEE, MMM d, yyyy")}
                    </span>
                    <span>•</span>
                    <span>
                      {format(startDate, "h:mm a")} – {format(endDate, "h:mm a")}{" "}
                      <span className="font-mono text-[10.5px] text-spruce-500">
                        {getShortTzLabel(timeZone, startDate)}
                      </span>
                    </span>
                    <span className="text-[11px] text-spruce-400">
                      ({formatDistanceToNow(startDate, { addSuffix: true })})
                    </span>
                  </div>

                  {meeting.location && (
                    <div className="flex items-center gap-1 text-spruce-600">
                      <MapPin className="size-3 text-spruce-400" />
                      <span>{meeting.location}</span>
                    </div>
                  )}

                  {meeting.attendees && meeting.attendees.length > 0 && (
                    <div className="flex items-center gap-1.5">
                      <Users className="size-3 text-spruce-400" />
                      <span>
                        {meeting.attendees.length} attendee{meeting.attendees.length > 1 ? "s" : ""}:
                      </span>
                      <span className="font-mono text-[11px] text-spruce-700">
                        {meeting.attendees.map((a) => a.name || a.email.split("@")[0]).join(", ")}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule Meeting Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-pure-white rounded-[2px] border border-charcoal-200 shadow-xl max-w-lg w-full p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-charcoal-100 pb-3">
              <h3 className="text-base font-semibold text-spruce-950 font-display">
                Schedule / Log Meeting
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-spruce-400 hover:text-spruce-900 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMeeting} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-medium text-spruce-700 mb-1">
                  Meeting Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-pure-white border border-charcoal-200 rounded-[2px] px-3 py-1.5 text-spruce-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  placeholder="e.g. Pipeline Review & Demo"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-spruce-700">Date &amp; Time</span>
                  <span className="font-mono text-[10.5px] text-spruce-500 bg-charcoal-mist border border-charcoal-100 px-1.5 py-0.5 rounded-[2px]">
                    Timezone: {timeZone} ({tzShort})
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-spruce-700 mb-1">
                      Start Time
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={startsAt}
                      onChange={(e) => setStartsAt(e.target.value)}
                      className="w-full bg-pure-white border border-charcoal-200 rounded-[2px] px-2.5 py-1.5 text-spruce-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-spruce-700 mb-1">
                      End Time
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={endsAt}
                      onChange={(e) => setEndsAt(e.target.value)}
                      className="w-full bg-pure-white border border-charcoal-200 rounded-[2px] px-2.5 py-1.5 text-spruce-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-spruce-700 mb-1">
                  Video Conference URL (Google Meet / Teams / Zoom)
                </label>
                <input
                  type="url"
                  value={conferenceUrl}
                  onChange={(e) => setConferenceUrl(e.target.value)}
                  placeholder="https://meet.google.com/xyz or https://teams.microsoft.com/..."
                  className="w-full bg-pure-white border border-charcoal-200 rounded-[2px] px-3 py-1.5 text-spruce-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-spruce-700 mb-1">
                  Location / Room
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Conference Room B or Virtual"
                  className="w-full bg-pure-white border border-charcoal-200 rounded-[2px] px-3 py-1.5 text-spruce-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-spruce-700 mb-1">
                  Attendee Emails (comma-separated)
                </label>
                <input
                  type="text"
                  value={attendeesInput}
                  onChange={(e) => setAttendeesInput(e.target.value)}
                  placeholder="client@acme.com, stakeholder@domain.com"
                  className="w-full bg-pure-white border border-charcoal-200 rounded-[2px] px-3 py-1.5 text-spruce-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-spruce-700 mb-1">
                  Agenda / Notes
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Add meeting agenda and discussion goals..."
                  className="w-full bg-pure-white border border-charcoal-200 rounded-[2px] px-3 py-1.5 text-spruce-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-charcoal-100">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs h-8 cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="text-xs h-8 bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
                >
                  {createMutation.isPending ? "Scheduling..." : "Schedule Meeting"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
