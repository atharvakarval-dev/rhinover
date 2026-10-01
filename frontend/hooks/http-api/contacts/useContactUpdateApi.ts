import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateContactService } from "@/services/contacts/contacts-service";
import { UpdateContactRequestType, UpdateContactResponseType } from "@/services/contacts/icontacts-service";

export const useContactUpdateApi = (onSuccess?: (data: UpdateContactResponseType) => void) => {
    const queryClient = useQueryClient();

    return useMutation<UpdateContactResponseType, Error, UpdateContactRequestType>({
        mutationFn: updateContactService,
        onSuccess: (data, params) => {
            queryClient.invalidateQueries({ queryKey: ['contacts-list'] });
            queryClient.invalidateQueries({ queryKey: ['contact-detail', params.id] });
            onSuccess?.(data);
        },
    });
};
