import { useQuery } from "@tanstack/react-query";

import { fetchStaleDealsService } from "@/services/dashboard/dashboard-service";
import { StaleDealsResponseType } from "@/services/dashboard/idashboard-service";
import { DashboardAnalyticsQuery } from "@/services/dashboard/idashboard-service";

export const useStaleDealsApi = (query?: DashboardAnalyticsQuery) => {
  return useQuery<StaleDealsResponseType, Error>({
    queryKey: ['stale-deals', query],
    queryFn: () => fetchStaleDealsService(query || {}),
  });
};
