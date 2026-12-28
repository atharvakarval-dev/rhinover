import { useQuery } from "@tanstack/react-query";
import { fetchLeadKanbanService } from "@/services/leads/leads-service";
import { LeadKanbanColumnType } from "@/services/leads/ileads-service";

export const useLeadKanbanApi = () => {
  return useQuery<LeadKanbanColumnType[], Error>({
    queryKey: ['leads-kanban'],
    queryFn: () => fetchLeadKanbanService(),
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
};
