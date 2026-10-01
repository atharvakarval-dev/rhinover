import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateCompanyService } from "@/services/companies/companies-service";
import { UpdateCompanyRequestType, UpdateCompanyResponseType } from "@/services/companies/icompanies-service";

export const useCompanyUpdateApi = (onSuccess?: (data: UpdateCompanyResponseType) => void) => {
    const queryClient = useQueryClient();

    return useMutation<UpdateCompanyResponseType, Error, UpdateCompanyRequestType>({
        mutationFn: updateCompanyService,
        onSuccess: (data, params) => {
            queryClient.invalidateQueries({ queryKey: ['companies-list'] });
            queryClient.invalidateQueries({ queryKey: ['company-detail', params.id] });
            onSuccess?.(data);
        },
    });
};