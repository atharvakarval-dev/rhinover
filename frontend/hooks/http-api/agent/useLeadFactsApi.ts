import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchLeadFactsService,
  decideFactService,
} from "@/services/agent/agent-service";
import {
  LeadFactsResponseType,
  FactStatus,
} from "@/services/agent/iagent-service";
import { toast } from "sonner";

export const useLeadFactsApi = (leadId: number | string) => {
  const queryClient = useQueryClient();

  const query = useQuery<LeadFactsResponseType, Error>({
    queryKey: ["agent-facts", leadId],
    queryFn: () => fetchLeadFactsService(leadId),
    enabled: !!leadId,
  });

  const decide = useMutation({
    mutationFn: ({
      factId,
      status,
    }: {
      factId: number | string;
      status: FactStatus;
    }) => decideFactService(factId, status),
    onSuccess: (_, variables) => {
      toast.success(
        variables.status === "accepted" ? "Fact accepted & record updated" : "Suggestion dismissed",
      );
      queryClient.invalidateQueries({ queryKey: ["agent-facts", leadId] });
      queryClient.invalidateQueries({ queryKey: ["lead-detail", leadId] });
    },
  });

  return {
    ...query,
    decideFact: decide.mutate,
    isDeciding: decide.isPending,
  };
};
