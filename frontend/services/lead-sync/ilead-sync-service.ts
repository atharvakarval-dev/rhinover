export interface IFacebookPage {
  id: number;
  organizationId: number;
  pageId: string;
  pageName: string;
  accessToken: string;
  category?: string;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IFacebookLeadForm {
  id: number;
  organizationId: number;
  pageId: string;
  formId: string;
  formName: string;
  fieldMapping: Record<string, string>;
  autoAssignUserId?: number | null;
  defaultLeadStatus: string;
  enabled: boolean;
  lastSyncedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  autoAssignUser?: {
    id: number;
    email: string;
    firstName?: string;
    lastName?: string;
  } | null;
}

export interface ILeadSyncLog {
  id: number;
  organizationId: number;
  source: string;
  leadgenId?: string | null;
  formId?: string | null;
  payload?: Record<string, any>;
  status: 'success' | 'duplicate' | 'failed';
  errorReason?: string | null;
  retryCount: number;
  createdLeadId?: number | null;
  createdAt: string;
  updatedAt: string;
  createdLead?: {
    id: number;
    leadName: string;
    email?: string;
    phone?: string;
  } | null;
}

export interface ConnectFacebookPagePayload {
  pageId: string;
  pageName: string;
  accessToken: string;
  category?: string;
  enabled?: boolean;
}

export interface SaveFacebookLeadFormPayload {
  pageId: string;
  formId: string;
  formName: string;
  fieldMapping?: Record<string, string>;
  autoAssignUserId?: number;
  defaultLeadStatus?: string;
  enabled?: boolean;
}

export interface ListLeadSyncLogsParams {
  status?: 'success' | 'duplicate' | 'failed';
  formId?: string;
  page?: number;
  limit?: number;
}

export interface ListLeadSyncLogsResponse {
  items: ILeadSyncLog[];
  total: number;
}
