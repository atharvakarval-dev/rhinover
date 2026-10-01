import { useMutation, useQueryClient } from "@tanstack/react-query";

import { assignDealCompanyService } from "@/services/deals/deals-service";
import { AssignDealCompanyRequestType, AssignDealCompanyResponseType } from "@/services/deals/ideals-service";

export const useDealCompanyAssignApi = (onSuccess?: (data: AssignDealCompanyResponseType) => void) => {
    const queryClient = useQueryClient();

    return useMutation<AssignDealCompanyResponseType, Error, AssignDealCompanyRequestType>({
        mutationFn: assignDealCompanyService,
        onSuccess: (response, params) => {
            queryClient.invalidateQueries({ queryKey: ['deal-detail', params.dealId] });
            if(onSuccess) {
                onSuccess(response);
            }
        },
    });
};
