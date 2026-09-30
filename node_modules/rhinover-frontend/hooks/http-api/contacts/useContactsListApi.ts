import { useQuery } from "@tanstack/react-query";
import { ContactsListRequestType, ContactsListResponseType } from "@/services/contacts/icontacts-service";
import { contactsListService } from "@/services/contacts/contacts-service";

export const useContactsListApi = (parameter: ContactsListRequestType) => {
  return useQuery<ContactsListResponseType, Error>({
    queryKey: ['contacts-list', parameter],
    queryFn: () => contactsListService(parameter),
  });
};
