import { useQuery } from "@tanstack/react-query";

import { contactsSearchService } from "@/services/contacts/contacts-service";
import { ContactsSearchRequestType, ContactsSearchResponseType } from "@/services/contacts/icontacts-service";

export const useContactSearchApi = (parameter: ContactsSearchRequestType, enabled: boolean) => {
  return useQuery<ContactsSearchResponseType, Error>({
    queryKey: ['contacts-search', parameter],
    queryFn: () => contactsSearchService(parameter),
    enabled
  });
};
