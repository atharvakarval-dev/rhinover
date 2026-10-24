import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";
import {
  ContactBriefType,
  LeadFactsResponseType,
  ContactFactType,
  AgentConversationType,
  FactStatus,
} from "./iagent-service";

export type CrmRecordType = 'lead' | 'contact' | 'company' | 'deal';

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

// --- Polymorphic CRM Record Services ---

export const fetchRecordBriefService = async (
  recordType: CrmRecordType,
  recordId: number | string,
): Promise<ContactBriefType> =>
  handleRequest("get", apiEndpoints.agentRecordBrief(recordType, recordId));

export const generateRecordBriefService = async (
  recordType: CrmRecordType,
  recordId: number | string,
): Promise<ContactBriefType> =>
  handleRequest("post", apiEndpoints.agentRecordGenerateBrief(recordType, recordId));

export const fetchRecordFactsService = async (
  recordType: CrmRecordType,
  recordId: number | string,
): Promise<LeadFactsResponseType> =>
  handleRequest("get", apiEndpoints.agentRecordFacts(recordType, recordId));

export const fetchRecordChatService = async (
  recordType: CrmRecordType,
  recordId: number | string,
): Promise<AgentConversationType[]> =>
  handleRequest("get", apiEndpoints.agentRecordChat(recordType, recordId));

export const sendRecordChatMessageService = async (
  recordType: CrmRecordType,
  recordId: number | string,
  message: string,
): Promise<AgentConversationType> =>
  handleRequest("post", apiEndpoints.agentRecordChat(recordType, recordId), { message });

export const answerRecordClarificationService = async (
  recordType: CrmRecordType,
  recordId: number | string,
  payload: { optionId: string; field?: string; value?: string },
): Promise<void> =>
  handleRequest("post", apiEndpoints.agentRecordClarify(recordType, recordId), payload);

export const executeRecordAgentActionService = async (
  recordType: CrmRecordType,
  recordId: number | string,
  payload: import("./iagent-service").ExecuteAgentActionRequest,
): Promise<import("./iagent-service").ExecuteAgentActionResponse> =>
  handleRequest("post", apiEndpoints.agentRecordExecuteAction(recordType, recordId), payload);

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

export const fetchOutboundCampaignsService = async (): Promise<
  import("./iagent-service").OutboundCampaignType[]
> => handleRequest("get", apiEndpoints.agentOutboundCampaigns);

export const createOutboundCampaignService = async (
  payload: import("./iagent-service").CreateOutboundCampaignPayload,
): Promise<import("./iagent-service").OutboundCampaignType> =>
  handleRequest("post", apiEndpoints.agentOutboundCampaigns, payload);

export const fetchOutboundCampaignDetailService = async (
  id: number | string,
): Promise<{
  campaign: import("./iagent-service").OutboundCampaignType;
  prospects: import("./iagent-service").OutboundProspectType[];
  pendingDraftsCount: number;
}> => handleRequest("get", apiEndpoints.agentOutboundCampaign(id));

export const addOutboundProspectsService = async (
  campaignId: number | string,
  payload: import("./iagent-service").AddOutboundProspectsPayload,
) => handleRequest("post", apiEndpoints.agentOutboundProspects(campaignId), payload);

export const profileOutboundProspectsService = async (
  campaignId: number | string,
) => handleRequest("post", apiEndpoints.agentOutboundProfile(campaignId));

export const generateOutboundSequencesService = async (
  campaignId: number | string,
) => handleRequest("post", apiEndpoints.agentOutboundGenerateSequences(campaignId));

export const fetchOutboundOutboxService = async (
  campaignId?: number | string,
): Promise<import("./iagent-service").OutboundEmailDraftType[]> =>
  handleRequest(
    "get",
    campaignId
      ? `${apiEndpoints.agentOutboundOutbox}?campaignId=${campaignId}`
      : apiEndpoints.agentOutboundOutbox,
  );

export const approveOutboundDraftService = async (draftId: number | string) =>
  handleRequest("post", apiEndpoints.agentOutboundApproveDraft(draftId));

export const rejectOutboundDraftService = async (draftId: number | string) =>
  handleRequest("post", apiEndpoints.agentOutboundRejectDraft(draftId));

export const approveAllOutboundDraftsService = async (
  campaignId?: number | string,
) =>
  handleRequest(
    "post",
    campaignId
      ? `${apiEndpoints.agentOutboundApproveAll}?campaignId=${campaignId}`
      : apiEndpoints.agentOutboundApproveAll,
  );

export const sendDueOutboundDraftsService = async () =>
  handleRequest("post", apiEndpoints.agentOutboundSendDue);

export const processOutboundReplyService = async (payload: {
  prospectId: number;
  replyText: string;
  fromEmail: string;
}) => handleRequest("post", apiEndpoints.agentOutboundProcessReply, payload);

