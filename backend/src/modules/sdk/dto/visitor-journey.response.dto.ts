export class VisitorJourneyItemDto {
  id: number;
  eventType: string;
  path: string;
  title: string | null;
  referrer: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  dwellTimeMs: number;
  dwellTimeFormatted: string;
  metadata: Record<string, any> | null;
  occurredAt: Date;
}

export class VisitorJourneyResponseDto {
  visitorId: string | null;
  leadId: number;
  firstSeenAt: Date | null;
  lastSeenAt: Date | null;
  totalPageViews: number;
  totalDwellTimeMs: number;
  totalDwellTimeFormatted: string;
  initialSource: string | null;
  initialMedium: string | null;
  initialCampaign: string | null;
  initialReferrer: string | null;
  conversionPath: string | null;
  conversionOccurredAt: Date | null;
  events: VisitorJourneyItemDto[];
}
