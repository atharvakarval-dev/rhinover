import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  executeRecordAgentActionService,
  CrmRecordType,
} from "@/services/agent/agent-service";
import {
  ExecuteAgentActionRequest,
  ExecuteAgentActionResponse,
} from "@/services/agent/iagent-service";
import { toast } from "sonner";

export const useAgentActionApi = (
  recordId: number | string,
  recordType: CrmRecordType = 'lead',
) => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    ExecuteAgentActionResponse,
    Error,
    ExecuteAgentActionRequest
  >({
    mutationFn: (payload) => executeRecordAgentActionService(recordType, recordId, payload),
    onSuccess: (data) => {
      toast.success(data.message || "Action executed successfully");
      queryClient.invalidateQueries({ queryKey: ["agent-chat", recordType, recordId] });
      queryClient.invalidateQueries({ queryKey: [`${recordType}-detail`, recordId] });
      queryClient.invalidateQueries({ queryKey: ["agent-brief", recordType, recordId] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      queryClient.invalidateQueries({ queryKey: ["whatsapp-messages", recordId] });
    },
    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message || err?.message || "Failed to execute CRM action",
      );
    },
  });

  return {
    executeAction: mutation.mutate,
    executeActionAsync: mutation.mutateAsync,
    isExecuting: mutation.isPending,
  };
};
