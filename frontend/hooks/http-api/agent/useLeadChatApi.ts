import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchLeadChatService,
  sendLeadChatMessageService,
  answerClarificationService,
} from "@/services/agent/agent-service";
import { AgentConversationType } from "@/services/agent/iagent-service";

export const useLeadChatApi = (leadId: number | string) => {
  const queryClient = useQueryClient();

  const query = useQuery<AgentConversationType[], Error>({
    queryKey: ["agent-chat", leadId],
    queryFn: () => fetchLeadChatService(leadId),
    enabled: !!leadId,
    refetchInterval: 10000,
  });

  const sendMessage = useMutation({
    mutationFn: (message: string) => sendLeadChatMessageService(leadId, message),
    onSuccess: (newMsg) => {
      queryClient.setQueryData<AgentConversationType[]>(
        ["agent-chat", leadId],
        (old = []) => [...old, newMsg],
      );
      queryClient.invalidateQueries({ queryKey: ["agent-chat", leadId] });
    },
  });

  const clarify = useMutation({
    mutationFn: (payload: { optionId: string; field?: string; value?: string }) =>
      answerClarificationService(leadId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agent-chat", leadId] });
      queryClient.invalidateQueries({ queryKey: ["agent-facts", leadId] });
      queryClient.invalidateQueries({ queryKey: ["lead-detail", leadId] });
    },
  });

  return {
    ...query,
    sendMessage: sendMessage.mutate,
    isSending: sendMessage.isPending,
    clarify: clarify.mutate,
    isClarifying: clarify.isPending,
  };
};
