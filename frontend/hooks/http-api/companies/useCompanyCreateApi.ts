import { refreshCrm } from "../refresh-crm";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createCompanyService } from "@/services/companies/companies-service";
import { CreateCompanyRequestType, CreateCompanyResponseType } from "@/services/companies/icompanies-service";

export const useCompanyCreateApi = (onSuccess: (data: CreateCompanyResponseType) => void) => {
    const queryClient = useQueryClient();
    return useMutation<CreateCompanyResponseType, Error, CreateCompanyRequestType>({
        mutationFn: createCompanyService,
        onSuccess: async (data) => {
            await refreshCrm(queryClient, "companies-list");
            onSuccess(data);
        },
    });
};