import { refreshCrm } from "../refresh-crm";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createContactService } from "@/services/contacts/contacts-service";
import { CreateContactRequestType, CreateContactResponseType } from "@/services/contacts/icontacts-service";

export const useContactCreateApi = (onSuccess: (data: CreateContactResponseType) => void) => {
    const queryClient = useQueryClient();
    return useMutation<CreateContactResponseType, Error, CreateContactRequestType>({
        mutationFn: createContactService,
        onSuccess: async (data) => {
            await refreshCrm(queryClient, "contacts-list");
            onSuccess(data);
        },
    });
};
