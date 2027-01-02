import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";

export interface CalendarAttendeeItem {
  id: number;
  email: string;
  name: string | null;
  responseStatus: string | null;
  isOrganizer: boolean;
  contactId: number | null;
}

export interface CalendarEventItem {
  id: number;
  iCalUid: string;
  title: string | null;
  description: string | null;
  location: string | null;
  conferenceUrl: string | null;
  startsAt: string;
  endsAt: string;
  isAllDay: boolean;
  status: string;
  organizerEmail: string | null;
  provider: 'google' | 'microsoft' | 'manual';
  companyId: number | null;
  contactId: number | null;
  dealId: number | null;
  attendees: CalendarAttendeeItem[];
  contact?: {
    id: number;
    firstName: string;
    lastName: string | null;
    email: string;
  } | null;
  company?: {
    id: number;
    name: string;
  } | null;
  deal?: {
    id: number;
    name: string;
  } | null;
}

export interface CalendarSyncSummary {
  accountsProcessed: number;
  eventsCreated: number;
  eventsUpdated: number;
  attendeesMatched: number;
}

export interface CreateCalendarEventPayload {
  title: string;
  description?: string;
  location?: string;
  conferenceUrl?: string;
  startsAt: string;
  endsAt: string;
  isAllDay?: boolean;
  contactId?: number;
  companyId?: number;
  dealId?: number;
  leadId?: number;
  attendeeEmails?: string[];
}

export const syncCalendarService = async (): Promise<CalendarSyncSummary> =>
  handleRequest("post", apiEndpoints.calendarSync);

export const fetchCalendarEventsService = async (
  upcoming?: boolean,
  limit?: number,
): Promise<CalendarEventItem[]> => {
  const params = new URLSearchParams();
  if (upcoming) params.append("upcoming", "true");
  if (limit) params.append("limit", String(limit));
  const qs = params.toString();
  return handleRequest("get", `${apiEndpoints.calendarEvents}${qs ? `?${qs}` : ""}`);
};

export const fetchRecordMeetingsService = async (
  recordType: 'contact' | 'company' | 'deal' | 'lead',
  recordId: number | string,
): Promise<CalendarEventItem[]> =>
  handleRequest("get", apiEndpoints.calendarRecordEvents(recordType, recordId));

export const createCalendarMeetingService = async (
  payload: CreateCalendarEventPayload,
): Promise<CalendarEventItem> =>
  handleRequest("post", apiEndpoints.calendarCreateEvent, payload);

export const deleteCalendarMeetingService = async (
  id: number | string,
): Promise<{ success: boolean; message: string }> =>
  handleRequest("delete", apiEndpoints.calendarDeleteEvent(id));
