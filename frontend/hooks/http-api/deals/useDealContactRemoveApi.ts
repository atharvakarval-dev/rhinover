import { useMutation, useQueryClient } from "@tanstack/react-query";

import { removeDealContactService } from "@/services/deals/deals-service";
import { RemoveDealContactRequestType, RemoveDealContactResponseType } from "@/services/deals/ideals-service";

export const useDealContactRemoveApi = (onSuccess?: (data: RemoveDealContactResponseType) => void) => {
    const queryClient = useQueryClient();

    return useMutation<RemoveDealContactResponseType, Error, RemoveDealContactRequestType>({
        mutationFn: removeDealContactService,
        onSuccess: (response, params) => {
            queryClient.invalidateQueries({ queryKey: ['deal-detail', params.dealId] });
            if(onSuccess) {
                onSuccess(response);
            }
        },
    });
};
