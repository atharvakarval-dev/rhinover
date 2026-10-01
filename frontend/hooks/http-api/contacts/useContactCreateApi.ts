import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createContactService } from "@/services/contacts/contacts-service";
import { CreateContactRequestType, CreateContactResponseType } from "@/services/contacts/icontacts-service";

export const useContactCreateApi = (onSuccess: (data: CreateContactResponseType) => void) => {
    const queryClient = useQueryClient();
    return useMutation<CreateContactResponseType, Error, CreateContactRequestType>({
        mutationFn: createContactService,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['contacts-list'] });
            onSuccess(data);
        },
    });
};
