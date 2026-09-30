import { useQuery } from "@tanstack/react-query";
import { ContactsSearchRequestType, ContactsSearchResponseType, FilterType } from "@/services/contacts/icontacts-service";
import { contactsSearchService } from "@/services/contacts/contacts-service";

export const useContactSearchApi = (parameter: ContactsSearchRequestType, enabled: boolean) => {
  return useQuery<ContactsSearchResponseType, Error>({
    queryKey: ['contacts-search', parameter],
    queryFn: () => contactsSearchService(parameter),
    enabled
  });
};

