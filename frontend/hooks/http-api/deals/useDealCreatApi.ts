import { refreshCrm } from "../refresh-crm";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { dealCreateService } from "@/services/deals/deals-service";
import { DealsCreateRequestType, DealsCreateResponseType } from "@/services/deals/ideals-service";

export const useDealsCreateApi = (onSuccess: (response: DealsCreateResponseType) => void) => {
    const queryClient = useQueryClient();

    return useMutation<DealsCreateResponseType, Error, DealsCreateRequestType>({
        mutationFn: dealCreateService,
        onSuccess: async (response) => {
            await refreshCrm(queryClient, "kanban-stage-deals", "deals-list");
            onSuccess(response);
        },
    });
}
