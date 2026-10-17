export interface IWhatsAppSettings {
  id?: number;
  organizationId: number;
  wabaId: string | null;
  phoneNumberId: string | null;
  accessToken: string | null;
  webhookVerifyToken: string | null;
  businessPhoneNumber: string | null;
  enabled: boolean;
  autoReplyEnabled?: boolean;
  autoReplyTemplate?: string | null;
  isConfigured: boolean;
}

export interface IWhatsAppTemplate {
  id: number;
  organizationId: number;
  name: string;
  category: string;
  body: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type WhatsAppMessageDirection = 'inbound' | 'outbound';
export type WhatsAppMessageStatus = 'sent' | 'delivered' | 'read' | 'failed';

export interface IWhatsAppMessage {
  id: number;
  organizationId: number;
  messageId: string | null;
  direction: WhatsAppMessageDirection;
  fromNumber: string;
  toNumber: string;
  body: string;
  mediaUrl: string | null;
  mediaType: string | null;
  status: WhatsAppMessageStatus;
  templateName: string | null;
  leadId: number | null;
  dealId: number | null;
  contactId: number | null;
  senderId: number | null;
  sentAt: string;
  sender?: {
    id: number;
    firstName?: string;
    lastName?: string;
    email?: string;
  };
}

export interface SendWhatsAppMessagePayload {
  toNumber: string;
  body: string;
  templateName?: string;
  mediaUrl?: string;
  mediaType?: string;
  leadId?: number;
  dealId?: number;
  contactId?: number;
}

export interface ListWhatsAppMessagesParams {
  leadId?: number;
  dealId?: number;
  contactId?: number;
  take?: number;
  skip?: number;
}

export interface ListWhatsAppMessagesResponse {
  data: IWhatsAppMessage[];
  total: number;
  skip: number;
  take: number;
}
