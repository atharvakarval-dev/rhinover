import { useQuery } from "@tanstack/react-query";

import { fetchDashboardStatsService } from "@/services/dashboard/dashboard-service";
import { DashboardStatsType } from "@/services/dashboard/idashboard-service";

export const useDashboardStatsApi = () => {
  return useQuery<DashboardStatsType, Error>({
    queryKey: ['dashboard-stats'],
    queryFn: fetchDashboardStatsService,
  });
};
