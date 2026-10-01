import { useMutation, useQueryClient } from "@tanstack/react-query";

import { assignDealContactService } from "@/services/deals/deals-service";
import { AssignDealContactRequestType, AssignDealContactResponseType } from "@/services/deals/ideals-service";

export const useDealContactAssignApi = (onSuccess?: (data: AssignDealContactResponseType) => void) => {
    const queryClient = useQueryClient();

    return useMutation<AssignDealContactResponseType, Error, AssignDealContactRequestType>({
        mutationFn: assignDealContactService,
        onSuccess: (response, params) => {
            queryClient.invalidateQueries({ queryKey: ['deal-detail', params.dealId] });
            if(onSuccess) {
                onSuccess(response);
            }
        },
    });
};
