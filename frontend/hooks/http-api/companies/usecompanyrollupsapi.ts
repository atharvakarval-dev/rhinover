import { useQuery } from "@tanstack/react-query";

import { fetchCompanyRollupsService } from "@/services/companies/companies-service";
import { CompanyRollupsResponseType } from "@/services/companies/icompanies-service";

export const useCompanyRollupsApi = (id: string | number | undefined) => {
  return useQuery<CompanyRollupsResponseType, Error>({
    queryKey: ['company-rollups', id],
    queryFn: () => fetchCompanyRollupsService(id as string | number),
    enabled: !!id,
  });
};
