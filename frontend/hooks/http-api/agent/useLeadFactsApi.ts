import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchRecordFactsService,
  decideFactService,
  CrmRecordType,
} from "@/services/agent/agent-service";
import {
  LeadFactsResponseType,
  FactStatus,
} from "@/services/agent/iagent-service";
import { toast } from "sonner";

export const useLeadFactsApi = (
  recordId: number | string,
  recordType: CrmRecordType = 'lead',
) => {
  const queryClient = useQueryClient();

  const query = useQuery<LeadFactsResponseType, Error>({
    queryKey: ["agent-facts", recordType, recordId],
    queryFn: () => fetchRecordFactsService(recordType, recordId),
    enabled: !!recordId,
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
      queryClient.invalidateQueries({ queryKey: ["agent-facts", recordType, recordId] });
      queryClient.invalidateQueries({ queryKey: [`${recordType}-detail`, recordId] });
    },
  });

  return {
    ...query,
    decideFact: decide.mutate,
    isDeciding: decide.isPending,
  };
};
