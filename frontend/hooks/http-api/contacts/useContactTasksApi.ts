import { useQuery } from "@tanstack/react-query";

import { fetchContactTasksService } from "@/services/contacts/contacts-service";
import { DealTasksListResponseType, DealTasksRequestParams } from "@/services/deals/ideals-service";

export const useContactTasksApi = (params: DealTasksRequestParams) => {
  return useQuery<DealTasksListResponseType, Error>({
    queryKey: ['contact-tasks-list', params],
    queryFn: () => fetchContactTasksService(params),
    enabled: !!params.id,
  });
};
