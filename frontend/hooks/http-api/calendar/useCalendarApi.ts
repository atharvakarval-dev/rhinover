import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  syncCalendarService,
  fetchCalendarEventsService,
  fetchRecordMeetingsService,
  createCalendarMeetingService,
  deleteCalendarMeetingService,
  CalendarEventItem,
  CalendarSyncSummary,
  CreateCalendarEventPayload,
} from "@/services/calendar/calendar-service";

export const CALENDAR_EVENTS_QUERY_KEY = ["calendar", "events"];

export const useCalendarEventsQuery = (upcoming?: boolean, limit?: number) => {
  return useQuery<CalendarEventItem[]>({
    queryKey: [...CALENDAR_EVENTS_QUERY_KEY, { upcoming, limit }],
    queryFn: () => fetchCalendarEventsService(upcoming, limit),
  });
};

export const useRecordMeetingsQuery = (
  recordType: 'contact' | 'company' | 'deal' | 'lead',
  recordId: number | string,
) => {
  return useQuery<CalendarEventItem[]>({
    queryKey: [...CALENDAR_EVENTS_QUERY_KEY, recordType, recordId],
    queryFn: () => fetchRecordMeetingsService(recordType, recordId),
    enabled: !!recordId,
  });
};

export const useSyncCalendarMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: syncCalendarService,
    onSuccess: (data: CalendarSyncSummary) => {
      queryClient.invalidateQueries({ queryKey: CALENDAR_EVENTS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["timeline"] });
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      toast.success(
        `Calendar synced: ${data.eventsCreated} new meetings imported, ${data.attendeesMatched} matched to CRM contacts.`,
      );
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to sync calendar meetings.");
    },
  });
};

export const useCreateMeetingMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCalendarEventPayload) =>
      createCalendarMeetingService(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CALENDAR_EVENTS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["timeline"] });
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      toast.success("Meeting scheduled successfully.");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to schedule meeting.");
    },
  });
};

export const useDeleteMeetingMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => deleteCalendarMeetingService(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CALENDAR_EVENTS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["timeline"] });
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      toast.success("Meeting removed from calendar.");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to remove meeting.");
    },
  });
};
