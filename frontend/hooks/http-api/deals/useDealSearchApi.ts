import { useQuery } from "@tanstack/react-query";

import { dealSearchService } from "@/services/deals/deals-service";
import { DealSearchRequestType, DealSearchResponseType } from "@/services/deals/ideals-service";

export const useDealSearchApi = (parameter: DealSearchRequestType, enabled: boolean) => {
  return useQuery<DealSearchResponseType, Error>({
    queryKey: ['deal-search', parameter],
    queryFn: () => dealSearchService(parameter),
    enabled
  });
};
