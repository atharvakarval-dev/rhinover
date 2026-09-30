import { useQuery } from "@tanstack/react-query";

import { fetchDealTasksService } from "@/services/deals/deals-service";
import { DealTasksListResponseType, DealTasksRequestParams } from "@/services/deals/ideals-service";

export const useDealTasksFetchApi = (params: DealTasksRequestParams) => {
  return useQuery<DealTasksListResponseType, Error>({
    queryKey: ['tasks-list', params],
    queryFn: () => fetchDealTasksService(params),
    enabled: !!params.id,
  });
};
