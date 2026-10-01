import { useMutation, useQueryClient } from "@tanstack/react-query";

import { removeDealCompanyService } from "@/services/deals/deals-service";
import { RemoveDealCompanyRequestType, RemoveDealCompanyResponseType } from "@/services/deals/ideals-service";

export const useDealCompanyRemoveApi = (onSuccess?: (data: RemoveDealCompanyResponseType) => void) => {
    const queryClient = useQueryClient();

    return useMutation<RemoveDealCompanyResponseType, Error, RemoveDealCompanyRequestType>({
        mutationFn: removeDealCompanyService,
        onSuccess: (response, params) => {
            queryClient.invalidateQueries({ queryKey: ['deal-detail', params.dealId] });
            if(onSuccess) {
                onSuccess(response);
            }
        },
    });
};
