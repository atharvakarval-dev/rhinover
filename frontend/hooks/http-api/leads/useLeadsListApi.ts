import { useQuery } from "@tanstack/react-query";
import { fetchLeadsListService } from "@/services/leads/leads-service";
import {
  LeadsListRequestType,
  LeadsListResponseType,
} from "@/services/leads/ileads-service";

export const useLeadsListApi = (parameters?: LeadsListRequestType) => {
  return useQuery<LeadsListResponseType, Error>({
    queryKey: ['leads-list', parameters],
    queryFn: () => fetchLeadsListService(parameters),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
};
