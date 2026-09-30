import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CreateCompanyRequestType, CreateCompanyResponseType } from "@/services/companies/icompanies-service";
import { createCompanyService } from "@/services/companies/companies-service";

export const useCompanyCreateApi = (onSuccess: (data: CreateCompanyResponseType) => void) => {
    const queryClient = useQueryClient();
    return useMutation<CreateCompanyResponseType, Error, CreateCompanyRequestType>({
        mutationFn: createCompanyService,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['companies-list'] });
            onSuccess(data);
        },
    });
};