import { useQuery } from "@tanstack/react-query";

import { fetchStaleDealsService } from "@/services/dashboard/dashboard-service";
import { StaleDealsResponseType } from "@/services/dashboard/idashboard-service";

export const useStaleDealsApi = () => {
  return useQuery<StaleDealsResponseType, Error>({
    queryKey: ['stale-deals'],
    queryFn: fetchStaleDealsService,
  });
};
