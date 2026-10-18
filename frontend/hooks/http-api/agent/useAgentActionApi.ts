import { useMutation, useQueryClient } from "@tanstack/react-query";
import { executeAgentActionService } from "@/services/agent/agent-service";
import {
  ExecuteAgentActionRequest,
  ExecuteAgentActionResponse,
} from "@/services/agent/iagent-service";
import { toast } from "sonner";

export const useAgentActionApi = (leadId: number | string) => {
  const queryClient = useQueryClient();

  const mutation = useMutation<
    ExecuteAgentActionResponse,
    Error,
    ExecuteAgentActionRequest
  >({
    mutationFn: (payload) => executeAgentActionService(leadId, payload),
    onSuccess: (data) => {
      toast.success(data.message || "Action executed successfully");
      queryClient.invalidateQueries({ queryKey: ["agent-chat", leadId] });
      queryClient.invalidateQueries({ queryKey: ["lead-detail", leadId] });
      queryClient.invalidateQueries({ queryKey: ["agent-brief", leadId] });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      queryClient.invalidateQueries({ queryKey: ["whatsapp-messages", leadId] });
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
