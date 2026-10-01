import { useQuery } from "@tanstack/react-query";

import { contactsListService } from "@/services/contacts/contacts-service";
import { ContactsListRequestType, ContactsListResponseType } from "@/services/contacts/icontacts-service";

export const useContactsListApi = (parameter: ContactsListRequestType) => {
  return useQuery<ContactsListResponseType, Error>({
    queryKey: ['contacts-list', parameter],
    queryFn: () => contactsListService(parameter),
  });
};
