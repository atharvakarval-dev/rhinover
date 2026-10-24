import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchRecordChatService,
  sendRecordChatMessageService,
  answerRecordClarificationService,
  CrmRecordType,
} from "@/services/agent/agent-service";
import { AgentConversationType } from "@/services/agent/iagent-service";

export const useLeadChatApi = (
  recordId: number | string,
  recordType: CrmRecordType = 'lead',
) => {
  const queryClient = useQueryClient();

  const query = useQuery<AgentConversationType[], Error>({
    queryKey: ["agent-chat", recordType, recordId],
    queryFn: () => fetchRecordChatService(recordType, recordId),
    enabled: !!recordId,
    refetchInterval: 10000,
  });

  const sendMessage = useMutation({
    mutationFn: (message: string) => sendRecordChatMessageService(recordType, recordId, message),
    onSuccess: (newMsg) => {
      queryClient.setQueryData<AgentConversationType[]>(
        ["agent-chat", recordType, recordId],
        (old = []) => [...old, newMsg],
      );
      queryClient.invalidateQueries({ queryKey: ["agent-chat", recordType, recordId] });
    },
  });

  const clarify = useMutation({
    mutationFn: (payload: { optionId: string; field?: string; value?: string }) =>
      answerRecordClarificationService(recordType, recordId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agent-chat", recordType, recordId] });
      queryClient.invalidateQueries({ queryKey: ["agent-facts", recordType, recordId] });
      queryClient.invalidateQueries({ queryKey: [`${recordType}-detail`, recordId] });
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
