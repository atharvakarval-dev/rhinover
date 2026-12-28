import { useQuery } from "@tanstack/react-query";

import { fetchDealsListService } from "@/services/deals/deals-service";
import {
  ListDealsRequestType,
  ListDealsResponseType,
} from "@/services/deals/ideals-service";

export const useDealsListApi = (params?: ListDealsRequestType) => {
  return useQuery<ListDealsResponseType, Error>({
    queryKey: [
      "deals-list",
      params?.pipelineId,
      params?.stageId,
      params?.ownerId,
      params?.search,
      params?.priority,
      params?.type,
      params?.skip,
      params?.take,
    ],
    queryFn: () => fetchDealsListService(params),
    refetchInterval: 45_000,
    refetchOnWindowFocus: true,
  });
};
