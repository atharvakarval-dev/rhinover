import { useQuery } from "@tanstack/react-query";
import { fetchLeadJourneyService } from "@/services/leads/leads-service";

export interface VisitorJourneyItem {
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
  occurredAt: string;
}

export interface VisitorJourneyData {
  visitorId: string | null;
  leadId: number;
  firstSeenAt: string | null;
  lastSeenAt: string | null;
  totalPageViews: number;
  totalDwellTimeMs: number;
  totalDwellTimeFormatted: string;
  initialSource: string | null;
  initialMedium: string | null;
  initialCampaign: string | null;
  initialReferrer: string | null;
  conversionPath: string | null;
  conversionOccurredAt: string | null;
  events: VisitorJourneyItem[];
}

export const useLeadJourneyApi = (leadId: number | string) => {
  return useQuery<VisitorJourneyData, Error>({
    queryKey: ['lead-journey', leadId],
    queryFn: () => fetchLeadJourneyService(leadId),
    enabled: !!leadId,
    staleTime: 1000 * 30, // 30 seconds
  });
};
