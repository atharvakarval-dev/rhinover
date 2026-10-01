import { useQuery } from "@tanstack/react-query";

import { fetchContactNotesService } from "@/services/contacts/contacts-service";
import { DealNotesListResponseType, DealNotesRequestParams } from "@/services/deals/ideals-service";

export const useContactNotesApi = (params: DealNotesRequestParams) => {
  return useQuery<DealNotesListResponseType, Error>({
    queryKey: ['contact-notes-list', params],
    queryFn: () => fetchContactNotesService(params),
    enabled: !!params.id,
  });
};
