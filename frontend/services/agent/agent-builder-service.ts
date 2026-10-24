import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";

export interface AgentSummary {
  id: number;
  name: string;
  description: string | null;
  status: 'DRAFT' | 'DEPLOYING' | 'LIVE' | 'PAUSED' | 'ARCHIVED';
  currentVersionId: number | null;
  currentVersionNumber: number;
  modelId: string;
  createdById: number;
  creatorName: string;
  triggerCount: number;
  runCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AgentVersionItem {
  id: number;
  agentId: number;
  versionNumber: number;
  status: 'DRAFT' | 'READY' | 'DEPLOYED';
  instructions: string;
  manifest: Record<string, any>;
  modelId: string;
  sandboxPolicy: Record<string, any>;
  deployedAt: string | null;
  createdAt: string;
}

export interface AgentTriggerItem {
  id: number;
  agentId: number;
  versionId: number | null;
  type: 'MANUAL' | 'SCHEDULE' | 'EVENT' | 'WEBHOOK';
  name: string;
  config: Record<string, any>;
  enabled: boolean;
  nextRunAt: string | null;
  lastRunAt: string | null;
}

export interface AgentRunItem {
  id: number;
  agentId: number;
  versionId: number | null;
  triggerType: string;
  status: 'QUEUED' | 'RUNNING' | 'WAITING_FOR_APPROVAL' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED';
  input: Record<string, any> | null;
  result: Record<string, any> | null;
  summary: string | null;
  modelId: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
  costUsd: number | null;
  errorCode: string | null;
  errorMessage: string | null;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
  initiatedBy?: {
    id: number;
    firstName: string;
    lastName: string | null;
  } | null;
  events?: AgentRunEventItem[];
}

export interface AgentRunEventItem {
  id: number;
  runId: number;
  sequence: number;
  type: string;
  data: Record<string, any>;
  emittedAt: string;
}

export interface AgentDetailResponse {
  id: number;
  name: string;
  description: string | null;
  status: 'DRAFT' | 'DEPLOYING' | 'LIVE' | 'PAUSED' | 'ARCHIVED';
  currentVersionId: number | null;
  organizationId: number;
  createdById: number;
  createdAt: string;
  updatedAt: string;
  versions: AgentVersionItem[];
  triggers: AgentTriggerItem[];
  runs: AgentRunItem[];
}

export const agentBuilderService = {
  async listAgents(): Promise<AgentSummary[]> {
    return handleRequest("get", apiEndpoints.agentBuilderList);
  },

  async getAgentById(id: number | string): Promise<AgentDetailResponse> {
    return handleRequest("get", apiEndpoints.agentBuilderDetail(id));
  },

  async createAgent(payload: { name: string; description?: string }): Promise<AgentSummary> {
    return handleRequest("post", apiEndpoints.agentBuilderCreate, payload);
  },

  async updateAgent(
    id: number | string,
    payload: { name?: string; description?: string; status?: string },
  ): Promise<any> {
    return handleRequest("put", apiEndpoints.agentBuilderUpdate(id), payload);
  },

  async deleteAgent(id: number | string): Promise<{ success: boolean; message: string }> {
    return handleRequest("delete", apiEndpoints.agentBuilderDelete(id));
  },

  async createVersion(
    agentId: number | string,
    payload: {
      instructions: string;
      manifest?: Record<string, any>;
      modelId?: string;
      sandboxPolicy?: Record<string, any>;
    },
  ): Promise<AgentVersionItem> {
    return handleRequest("post", apiEndpoints.agentBuilderCreateVersion(agentId), payload);
  },

  async deployVersion(agentId: number | string, versionId: number | string): Promise<any> {
    return handleRequest("post", apiEndpoints.agentBuilderDeployVersion(agentId, versionId));
  },

  async createTrigger(
    agentId: number | string,
    payload: {
      name: string;
      type: string;
      config?: Record<string, any>;
      enabled?: boolean;
    },
  ): Promise<AgentTriggerItem> {
    return handleRequest("post", apiEndpoints.agentBuilderCreateTrigger(agentId), payload);
  },

  async updateTrigger(
    triggerId: number | string,
    payload: { name?: string; config?: Record<string, any>; enabled?: boolean },
  ): Promise<AgentTriggerItem> {
    return handleRequest("put", apiEndpoints.agentBuilderUpdateTrigger(triggerId), payload);
  },

  async deleteTrigger(triggerId: number | string): Promise<{ success: boolean }> {
    return handleRequest("delete", apiEndpoints.agentBuilderDeleteTrigger(triggerId));
  },

  async runAgent(
    agentId: number | string,
    payload?: { input?: Record<string, any> },
  ): Promise<AgentRunItem> {
    return handleRequest("post", apiEndpoints.agentBuilderRun(agentId), payload || {});
  },

  async getAgentRuns(agentId: number | string, limit?: number): Promise<AgentRunItem[]> {
    return handleRequest("get", apiEndpoints.agentBuilderRuns(agentId, limit));
  },

  async getRunDetails(runId: number | string): Promise<AgentRunItem> {
    return handleRequest("get", apiEndpoints.agentBuilderRunDetails(runId));
  },
};
