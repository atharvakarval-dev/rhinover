import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchRecordBriefService,
  generateRecordBriefService,
  CrmRecordType,
} from "@/services/agent/agent-service";
import { ContactBriefType } from "@/services/agent/iagent-service";

export const useLeadBriefApi = (
  recordId: number | string,
  recordType: CrmRecordType = 'lead',
) => {
  const queryClient = useQueryClient();

  const query = useQuery<ContactBriefType, Error>({
    queryKey: ["agent-brief", recordType, recordId],
    queryFn: () => fetchRecordBriefService(recordType, recordId),
    enabled: !!recordId,
    staleTime: 60 * 1000,
  });

  const regenerate = useMutation({
    mutationFn: () => generateRecordBriefService(recordType, recordId),
    onSuccess: (data) => {
      queryClient.setQueryData(["agent-brief", recordType, recordId], data);
    },
  });

  return {
    ...query,
    regenerateBrief: regenerate.mutate,
    isRegenerating: regenerate.isPending,
  };
};
