import { dealAssignCompaniesService } from "@/services/deals/deals-service";
import { DealAssignCompaniesRequestType, DealAssignCompaniesResponseType } from "@/services/deals/ideals-service";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useDealAssignCompaniesApi = () => {
    const queryClient = useQueryClient();

    return useMutation<DealAssignCompaniesResponseType, Error, DealAssignCompaniesRequestType>({
        mutationFn: dealAssignCompaniesService,
        onSuccess: (response, params) => {
            queryClient.invalidateQueries({ queryKey: ['deal-detail', params.dealId] });
        },
    });
}