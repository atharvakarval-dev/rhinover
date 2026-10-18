import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchLeadBriefService,
  generateLeadBriefService,
} from "@/services/agent/agent-service";
import { ContactBriefType } from "@/services/agent/iagent-service";

export const useLeadBriefApi = (leadId: number | string) => {
  const queryClient = useQueryClient();

  const query = useQuery<ContactBriefType, Error>({
    queryKey: ["agent-brief", leadId],
    queryFn: () => fetchLeadBriefService(leadId),
    enabled: !!leadId,
    staleTime: 60 * 1000,
  });

  const regenerate = useMutation({
    mutationFn: () => generateLeadBriefService(leadId),
    onSuccess: (data) => {
      queryClient.setQueryData(["agent-brief", leadId], data);
    },
  });

  return {
    ...query,
    regenerateBrief: regenerate.mutate,
    isRegenerating: regenerate.isPending,
  };
};
