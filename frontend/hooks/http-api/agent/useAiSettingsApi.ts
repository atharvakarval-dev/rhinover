import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchAiSettingsService,
  updateAiSettingsService,
  testAiKeyService,
} from "@/services/agent/agent-service";
import {
  AgentAiSettingsType,
  UpdateAiSettingsRequest,
  TestAiKeyRequest,
} from "@/services/agent/iagent-service";
import { toast } from "sonner";

export const useAiSettingsApi = () => {
  const queryClient = useQueryClient();

  const query = useQuery<AgentAiSettingsType, Error>({
    queryKey: ["agent-ai-settings"],
    queryFn: () => fetchAiSettingsService(),
  });

  const update = useMutation({
    mutationFn: (payload: UpdateAiSettingsRequest) => updateAiSettingsService(payload),
    onSuccess: (data) => {
      toast.success("AI Configuration saved successfully!", { id: "save-ai-settings" });
      queryClient.setQueryData(["agent-ai-settings"], data);
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to save AI configuration", { id: "save-ai-settings" });
    },
  });

  const testKey = useMutation({
    mutationFn: (payload: TestAiKeyRequest) => testAiKeyService(payload),
  });

  return {
    ...query,
    updateSettings: update.mutate,
    isUpdating: update.isPending,
    testKey: testKey.mutateAsync,
    isTesting: testKey.isPending,
  };
};
