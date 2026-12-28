import { useMutation, useQueryClient } from "@tanstack/react-query";

import { dealCreateService } from "@/services/deals/deals-service";
import { DealsCreateRequestType, DealsCreateResponseType } from "@/services/deals/ideals-service";

export const useDealsCreateApi = (onSuccess: (response: DealsCreateResponseType) => void) => {
    const queryClient = useQueryClient();

    return useMutation<DealsCreateResponseType, Error, DealsCreateRequestType>({
        mutationFn: dealCreateService,
        onSuccess: (response, params) => {
            queryClient.invalidateQueries({ queryKey: ['kanban-stage-deals', params.stageId] });
            queryClient.invalidateQueries({ queryKey: ['deals-list'] });
            onSuccess(response);
        },
    });
}
