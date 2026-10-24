import { Injectable, Logger } from '@nestjs/common';
import { StandardCalendarEvent } from './google-calendar.service';

@Injectable()
export class MicrosoftCalendarService {
  private readonly logger = new Logger(MicrosoftCalendarService.name);

  async fetchEvents(
    accessToken: string,
    sinceDays: number = 30,
    horizonDays: number = 60,
  ): Promise<StandardCalendarEvent[]> {
    try {
      const startDateTime = new Date(Date.now() - sinceDays * 86400 * 1000).toISOString();
      const endDateTime = new Date(Date.now() + horizonDays * 86400 * 1000).toISOString();

      const url = `https://graph.microsoft.com/v1.0/me/calendarView?startDateTime=${encodeURIComponent(
        startDateTime,
      )}&endDateTime=${encodeURIComponent(endDateTime)}&$top=250`;

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/json',
          Prefer: 'outlook.timezone="UTC"',
        },
      });

      if (!response.ok) {
        this.logger.warn(`Microsoft Graph Calendar error: ${response.status} ${response.statusText}`);
        return [];
      }

      const body = (await response.json()) as any;
      const items = body?.value || [];

      return items.map((item: any): StandardCalendarEvent => {
        const isAllDay = !!item.isAllDay;
        const startsAt = new Date(item.start?.dateTime ? `${item.start.dateTime}Z` : Date.now());
        const endsAt = new Date(item.end?.dateTime ? `${item.end.dateTime}Z` : startsAt);

        let conferenceUrl = item.onlineMeeting?.joinUrl || null;
        if (!conferenceUrl && item.onlineMeetingUrl) {
          conferenceUrl = item.onlineMeetingUrl;
        }

        const attendees = (item.attendees || []).map((att: any) => ({
          email: (att.emailAddress?.address || '').toLowerCase().trim(),
          name: att.emailAddress?.name || null,
          responseStatus: att.status?.response || null,
          isOrganizer: false,
        })).filter((a: any) => !!a.email);

        const organizerEmail = item.organizer?.emailAddress?.address?.toLowerCase().trim() || null;
        if (organizerEmail) {
          attendees.push({
            email: organizerEmail,
            name: item.organizer?.emailAddress?.name || null,
            responseStatus: 'accepted',
            isOrganizer: true,
          });
        }

        return {
          iCalUid: item.iCalUId || item.id,
          externalEventId: item.id,
          originalStartTime: startsAt,
          title: item.subject || 'Untitled Meeting',
          description: item.bodyPreview || null,
          location: item.location?.displayName || null,
          conferenceUrl,
          startsAt,
          endsAt,
          isAllDay,
          status: item.isCancelled ? 'cancelled' : 'confirmed',
          organizerEmail,
          provider: 'microsoft',
          attendees,
        };
      });
    } catch (err: any) {
      this.logger.error(`Error fetching Microsoft Calendar events: ${err?.message || err}`);
      return [];
    }
  }
}
