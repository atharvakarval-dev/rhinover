import { useQuery } from "@tanstack/react-query";

import { fetchDealNotesService } from "@/services/deals/deals-service";
import { DealNotesListResponseType, DealNotesRequestParams } from "@/services/deals/ideals-service";

export const useDealNotesApi = (params: DealNotesRequestParams) => {
  return useQuery<DealNotesListResponseType, Error>({
    queryKey: ['notes-list', params],
    queryFn: () => fetchDealNotesService(params),
    enabled: !!params.id,
  });
};
