import { useQuery } from "@tanstack/react-query";

import { companiesListService } from "@/services/companies/companies-service";
import { CompaniesListRequestType, CompaniesListResponseType } from "@/services/companies/icompanies-service";

export const useCompaniesListApi = (parameter: CompaniesListRequestType) => {
  return useQuery<CompaniesListResponseType, Error>({
    queryKey: ['companies-list', parameter],
    queryFn: () => companiesListService(parameter),
  });
};