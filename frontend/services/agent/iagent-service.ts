export interface ContactBriefType {
  id: number;
  leadId: number;
  summary: string;
  companyOverview?: string;
  talkingPoints: string[];
  painPoints: string[];
  recentInteractions?: string;
  recommendedAction?: string;
  generatedByModel: string;
  createdAt: string;
  updatedAt: string;
}

export type FactStatus = 'pending' | 'accepted' | 'rejected';
export type EvidenceTier = 'strong' | 'moderate' | 'weak';

export interface ContactFactType {
  id: number;
  organizationId: number;
  leadId?: number;
  contactId?: number;
  companyId?: number;
  field: string;
  value: string;
  source: string;
  sourceUrl?: string;
  evidenceTier: EvidenceTier;
  status: FactStatus;
  decidedByUserId?: number;
  decidedAt?: string;
  createdAt: string;
}

export interface LeadFactsResponseType {
  accepted: ContactFactType[];
  pending: ContactFactType[];
  rejected: ContactFactType[];
}

export interface AgentConversationType {
  id: number;
  leadId: number;
  userId?: number | null;
  role: 'user' | 'agent' | 'system';
  content: string;
  clarificationOptions?: {
    id: string;
    label: string;
    field?: string;
    value?: string;
  }[] | null;
  createdAt: string;
}

export interface AgentAiSettingsType {
  provider: string; // openai | gemini | anthropic | openrouter | ollama | groq
  model: string;
  baseUrl?: string | null;
  enabled: boolean;
  hasKey: boolean;
  maskedKey: string | null;
}

export interface UpdateAiSettingsRequest {
  provider: string;
  apiKey?: string;
  model: string;
  baseUrl?: string;
  enabled?: boolean;
}

export interface TestAiKeyRequest {
  provider: string;
  apiKey: string;
  model?: string;
  baseUrl?: string;
}

export interface TestAiKeyResponse {
  valid: boolean;
  message: string;
}

export type CrmActionType =
  | 'create_task'
  | 'send_whatsapp'
  | 'update_lead'
  | 'add_timeline_note';

export interface ExecuteAgentActionRequest {
  action: CrmActionType;
  params?: Record<string, any>;
}

export interface ExecuteAgentActionResponse {
  success: boolean;
  action: string;
  message: string;
  taskId?: number;
  noteId?: number;
}

export interface OutboundCampaignType {
  id: number;
  organizationId: number;
  name: string;
  targetAudience: string;
  valueProposition: string;
  status: 'draft' | 'active' | 'paused' | 'completed';
  requireApproval: boolean;
  maxDailySends: number;
  dailySentCount: number;
  totalProspects: number;
  totalSent: number;
  totalReplied: number;
  totalInterested: number;
  createdAt: string;
  updatedAt: string;
}

export interface OutboundProspectType {
  id: number;
  organizationId: number;
  campaignId: number;
  companyName: string;
  website?: string | null;
  contactName: string;
  email: string;
  phone?: string | null;
  jobTitle?: string | null;
  city?: string | null;
  status: 'discovered' | 'profiled' | 'queued' | 'sent' | 'replied' | 'interested' | 'unsubscribed' | 'converted';
  profileSignals?: Record<string, any> | null;
  leadId?: number | null;
  createdAt: string;
}

export interface OutboundEmailDraftType {
  id: number;
  organizationId: number;
  campaignId: number;
  prospectId: number;
  stepNumber: number;
  subject: string;
  body: string;
  framework: string;
  status: 'pending_approval' | 'approved' | 'rejected' | 'sent' | 'failed';
  scheduledFor: string;
  sentAt?: string | null;
  prospect?: OutboundProspectType;
}

export interface CreateOutboundCampaignPayload {
  name: string;
  targetAudience: string;
  valueProposition: string;
  requireApproval?: boolean;
  maxDailySends?: number;
}

export interface AddOutboundProspectsPayload {
  prospects: {
    companyName: string;
    website?: string;
    contactName: string;
    email: string;
    phone?: string;
    jobTitle?: string;
    city?: string;
  }[];
}

