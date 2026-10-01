import { useQuery } from "@tanstack/react-query";

import { fetchDealDetailService } from "@/services/deals/deals-service";
import { DealDetailResponseType } from "@/services/deals/ideals-service";

export const useFetchDealDetailApi = (id: number) => {
  return useQuery<DealDetailResponseType, Error>({
    queryKey: ['deal-detail', id],
    queryFn: () => fetchDealDetailService(id),
    enabled: !!id,
  });
};
