import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  agentBuilderService,
  AgentSummary,
  AgentDetailResponse,
  AgentRunItem,
} from "@/services/agent/agent-builder-service";

export const AGENT_BUILDER_KEY = ["agent-builder", "agents"];
export const AGENT_DETAIL_KEY = ["agent-builder", "agent"];
export const AGENT_RUNS_KEY = ["agent-builder", "runs"];
export const AGENT_RUN_DETAIL_KEY = ["agent-builder", "run-detail"];

export const useAgentsListQuery = () => {
  return useQuery<AgentSummary[]>({
    queryKey: AGENT_BUILDER_KEY,
    queryFn: () => agentBuilderService.listAgents(),
  });
};

export const useAgentDetailQuery = (id: number | string) => {
  return useQuery<AgentDetailResponse>({
    queryKey: [...AGENT_DETAIL_KEY, String(id)],
    queryFn: () => agentBuilderService.getAgentById(id),
    enabled: !!id,
  });
};

export const useCreateAgentMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; description?: string }) =>
      agentBuilderService.createAgent(payload),
    onSuccess: (agent) => {
      queryClient.invalidateQueries({ queryKey: AGENT_BUILDER_KEY });
      toast.success(`Agent "${agent.name}" created!`);
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to create agent");
    },
  });
};

export const useUpdateAgentMutation = (agentId: number | string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name?: string; description?: string; status?: string }) =>
      agentBuilderService.updateAgent(agentId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AGENT_BUILDER_KEY });
      queryClient.invalidateQueries({ queryKey: [...AGENT_DETAIL_KEY, String(agentId)] });
      toast.success("Agent settings updated");
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to update agent");
    },
  });
};

export const useDeleteAgentMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number | string) => agentBuilderService.deleteAgent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AGENT_BUILDER_KEY });
      toast.success("Agent deleted");
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to delete agent");
    },
  });
};

export const useCreateVersionMutation = (agentId: number | string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      instructions: string;
      manifest?: Record<string, any>;
      modelId?: string;
      sandboxPolicy?: Record<string, any>;
    }) => agentBuilderService.createVersion(agentId, payload),
    onSuccess: (version) => {
      queryClient.invalidateQueries({ queryKey: [...AGENT_DETAIL_KEY, String(agentId)] });
      toast.success(`Created draft Version ${version.versionNumber}`);
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to save version");
    },
  });
};

export const useDeployVersionMutation = (agentId: number | string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (versionId: number | string) =>
      agentBuilderService.deployVersion(agentId, versionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: AGENT_BUILDER_KEY });
      queryClient.invalidateQueries({ queryKey: [...AGENT_DETAIL_KEY, String(agentId)] });
      toast.success("Version deployed and set to LIVE!");
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to deploy version");
    },
  });
};

export const useCreateTriggerMutation = (agentId: number | string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      name: string;
      type: string;
      config?: Record<string, any>;
      enabled?: boolean;
    }) => agentBuilderService.createTrigger(agentId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...AGENT_DETAIL_KEY, String(agentId)] });
      toast.success("Trigger created");
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to create trigger");
    },
  });
};

export const useUpdateTriggerMutation = (agentId: number | string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      triggerId,
      payload,
    }: {
      triggerId: number | string;
      payload: { name?: string; config?: Record<string, any>; enabled?: boolean };
    }) => agentBuilderService.updateTrigger(triggerId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...AGENT_DETAIL_KEY, String(agentId)] });
      toast.success("Trigger updated");
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to update trigger");
    },
  });
};

export const useDeleteTriggerMutation = (agentId: number | string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (triggerId: number | string) =>
      agentBuilderService.deleteTrigger(triggerId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...AGENT_DETAIL_KEY, String(agentId)] });
      toast.success("Trigger removed");
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to delete trigger");
    },
  });
};

export const useRunAgentMutation = (agentId: number | string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload?: { input?: Record<string, any> } | void) =>
      agentBuilderService.runAgent(agentId, payload || undefined),
    onSuccess: (run) => {
      queryClient.invalidateQueries({ queryKey: [...AGENT_DETAIL_KEY, String(agentId)] });
      queryClient.invalidateQueries({ queryKey: [...AGENT_RUNS_KEY, String(agentId)] });
      if (run.status === "SUCCEEDED") {
        toast.success("Agent run completed successfully!");
      } else {
        toast.error(`Agent run finished with status: ${run.status}`);
      }
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to execute agent run");
    },
  });
};

export const useAgentRunsQuery = (agentId: number | string, limit?: number) => {
  return useQuery<AgentRunItem[]>({
    queryKey: [...AGENT_RUNS_KEY, String(agentId), limit],
    queryFn: () => agentBuilderService.getAgentRuns(agentId, limit),
    enabled: !!agentId,
  });
};

export const useRunDetailsQuery = (runId: number | string) => {
  return useQuery<AgentRunItem>({
    queryKey: [...AGENT_RUN_DETAIL_KEY, String(runId)],
    queryFn: () => agentBuilderService.getRunDetails(runId),
    enabled: !!runId,
  });
};
