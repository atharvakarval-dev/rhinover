import { useQuery } from "@tanstack/react-query";

import { companiesSearchService } from "@/services/companies/companies-service";
import { CompaniesSearchRequestType, CompaniesSearchResponseType } from "@/services/companies/icompanies-service";

export const useCompanySearchApi = (parameter: CompaniesSearchRequestType, enabled: boolean) => {
  return useQuery<CompaniesSearchResponseType, Error>({
    queryKey: ['companies-search', parameter],
    queryFn: () => companiesSearchService(parameter),
    enabled
  });
};
