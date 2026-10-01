import { useMutation, useQueryClient } from "@tanstack/react-query";

import { OrganisationRegisterRequestType, OrganisationRegisterResponseType } from "@/services/organisation-service/iorganisation-service";
import { createOrganizationService } from "@/services/organisation-service/organisation-service";

export const useOrganisationRegisterApi = (onSuccess: (response: OrganisationRegisterResponseType) => void ) => {
    const queryClient = useQueryClient();

    return useMutation<OrganisationRegisterResponseType, Error, OrganisationRegisterRequestType>({
        mutationFn: createOrganizationService,
        onSuccess: (response) => {
            queryClient.invalidateQueries({ queryKey: ['current-user-details'] });
            queryClient.invalidateQueries({ queryKey: ['pipelines-search-list'] });
            onSuccess(response);
        },
    });
}
