import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";
import {
  ContactBriefType,
  LeadFactsResponseType,
  ContactFactType,
  AgentConversationType,
  FactStatus,
} from "./iagent-service";

export const fetchLeadBriefService = async (
  leadId: number | string,
): Promise<ContactBriefType> =>
  handleRequest("get", apiEndpoints.agentLeadBrief(leadId));

export const generateLeadBriefService = async (
  leadId: number | string,
): Promise<ContactBriefType> =>
  handleRequest("post", apiEndpoints.agentLeadGenerateBrief(leadId));

export const fetchLeadFactsService = async (
  leadId: number | string,
): Promise<LeadFactsResponseType> =>
  handleRequest("get", apiEndpoints.agentLeadFacts(leadId));

export const decideFactService = async (
  factId: number | string,
  status: FactStatus,
): Promise<ContactFactType> =>
  handleRequest("post", apiEndpoints.agentFactDecide(factId), { status });

export const fetchLeadChatService = async (
  leadId: number | string,
): Promise<AgentConversationType[]> =>
  handleRequest("get", apiEndpoints.agentLeadChat(leadId));

export const sendLeadChatMessageService = async (
  leadId: number | string,
  message: string,
): Promise<AgentConversationType> =>
  handleRequest("post", apiEndpoints.agentLeadChat(leadId), { message });

export const answerClarificationService = async (
  leadId: number | string,
  payload: { optionId: string; field?: string; value?: string },
): Promise<void> =>
  handleRequest("post", apiEndpoints.agentLeadClarify(leadId), payload);

export const fetchAiSettingsService = async (): Promise<import("./iagent-service").AgentAiSettingsType> =>
  handleRequest("get", apiEndpoints.agentSettings);

export const updateAiSettingsService = async (
  payload: import("./iagent-service").UpdateAiSettingsRequest,
): Promise<import("./iagent-service").AgentAiSettingsType> =>
  handleRequest("post", apiEndpoints.agentSettings, payload);

export const testAiKeyService = async (
  payload: import("./iagent-service").TestAiKeyRequest,
): Promise<import("./iagent-service").TestAiKeyResponse> =>
  handleRequest("post", apiEndpoints.agentTestKey, payload);

export const executeAgentActionService = async (
  leadId: number | string,
  payload: import("./iagent-service").ExecuteAgentActionRequest,
): Promise<import("./iagent-service").ExecuteAgentActionResponse> =>
  handleRequest("post", apiEndpoints.agentLeadExecuteAction(leadId), payload);

