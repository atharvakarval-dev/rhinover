import { useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchContactDetailService } from "@/services/contacts/contacts-service";
import { ContactDetailRequestType, ContactDetailType } from "@/services/contacts/icontacts-service";

export const useContactDetailApi = (params: ContactDetailRequestType) => {
  const queryClient = useQueryClient();

  const clearContactDetailCache = () => {
    queryClient.invalidateQueries({ queryKey: ['contact-detail', params.id] });
  }

  const query = useQuery<ContactDetailType, Error>({
    queryKey: ['contact-detail', params.id],
    queryFn: () => fetchContactDetailService(params),
    enabled: !!params.id,
  });

  return { ...query, clearContactDetailCache };
};
