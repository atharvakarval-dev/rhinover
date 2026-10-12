import { useQuery } from "@tanstack/react-query";
import { fetchLeadDetailService } from "@/services/leads/leads-service";
import { LeadType } from "@/services/leads/ileads-service";

export const useLeadDetailApi = (id: number | string) => {
  return useQuery<LeadType, Error>({
    queryKey: ['lead-detail', id],
    queryFn: () => fetchLeadDetailService(id),
    enabled: !!id,
  });
};
