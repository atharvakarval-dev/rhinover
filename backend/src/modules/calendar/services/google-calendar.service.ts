import { Injectable, Logger } from '@nestjs/common';

export interface StandardCalendarEvent {
  iCalUid: string;
  externalEventId: string;
  originalStartTime: Date;
  title: string | null;
  description: string | null;
  location: string | null;
  conferenceUrl: string | null;
  startsAt: Date;
  endsAt: Date;
  isAllDay: boolean;
  status: string;
  organizerEmail: string | null;
  provider: 'google' | 'microsoft';
  attendees: Array<{
    email: string;
    name: string | null;
    responseStatus: string | null;
    isOrganizer: boolean;
  }>;
}

@Injectable()
export class GoogleCalendarService {
  private readonly logger = new Logger(GoogleCalendarService.name);

  async fetchEvents(
    accessToken: string,
    sinceDays: number = 30,
    horizonDays: number = 60,
  ): Promise<StandardCalendarEvent[]> {
    try {
      const timeMin = new Date(Date.now() - sinceDays * 86400 * 1000).toISOString();
      const timeMax = new Date(Date.now() + horizonDays * 86400 * 1000).toISOString();

      const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(
        timeMin,
      )}&timeMax=${encodeURIComponent(
        timeMax,
      )}&singleEvents=true&orderBy=startTime&maxResults=250`;

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        this.logger.warn(`Google Calendar API error: ${response.status} ${response.statusText}`);
        return [];
      }

      const body = (await response.json()) as any;
      const items = body?.items || [];

      return items.map((item: any): StandardCalendarEvent => {
        const isAllDay = !item.start?.dateTime && !!item.start?.date;
        const startsAt = new Date(item.start?.dateTime || item.start?.date);
        const endsAt = new Date(item.end?.dateTime || item.end?.date || startsAt);

        let conferenceUrl = item.hangoutLink || null;
        if (!conferenceUrl && item.conferenceData?.entryPoints) {
          const videoEntry = item.conferenceData.entryPoints.find(
            (ep: any) => ep.entryPointType === 'video',
          );
          if (videoEntry) conferenceUrl = videoEntry.uri;
        }

        const attendees = (item.attendees || []).map((att: any) => ({
          email: (att.email || '').toLowerCase().trim(),
          name: att.displayName || null,
          responseStatus: att.responseStatus || null,
          isOrganizer: !!att.organizer,
        })).filter((a: any) => !!a.email);

        return {
          iCalUid: item.iCalUID || item.id,
          externalEventId: item.id,
          originalStartTime: startsAt,
          title: item.summary || 'Untitled Meeting',
          description: item.description || null,
          location: item.location || null,
          conferenceUrl,
          startsAt,
          endsAt,
          isAllDay,
          status: item.status || 'confirmed',
          organizerEmail: item.organizer?.email?.toLowerCase().trim() || null,
          provider: 'google',
          attendees,
        };
      });
    } catch (err: any) {
      this.logger.error(`Error fetching Google Calendar events: ${err?.message || err}`);
      return [];
    }
  }
}
