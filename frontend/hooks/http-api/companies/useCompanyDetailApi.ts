import { useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchCompanyeDetailService } from "@/services/companies/companies-service";
import { CompanyDetailRequestType, CompanyDetailType } from "@/services/companies/icompanies-service";

export const useCompanyDetailApi = (params: CompanyDetailRequestType) => {
  const queryClient = useQueryClient();

  const clearCompanyDetailCache = () => {
    queryClient.invalidateQueries({ queryKey: ['company-detail', params] });
  }

  const query = useQuery<CompanyDetailType, Error>({
    queryKey: ['company-detail', params.id],
    queryFn: () => fetchCompanyeDetailService(params),
    enabled: !!params.id,
  });

  return { ...query, clearCompanyDetailCache };
};