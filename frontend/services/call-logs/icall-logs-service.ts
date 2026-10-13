export type CallType = 'Incoming' | 'Outgoing';

export type CallStatus =
  | 'Completed'
  | 'Busy'
  | 'No Answer'
  | 'Failed'
  | 'In Progress'
  | 'Ringing'
  | 'Initiated'
  | 'Queued'
  | 'Canceled';

export type TelephonyMedium = 'Manual' | 'Twilio' | 'Exotel';

export interface ICallLog {
  id: number;
  createdAt: string;
  updatedAt: string;
  organizationId: number;
  ownerId?: number | null;
  type: CallType;
  status: CallStatus;
  telephonyMedium: TelephonyMedium;
  fromNumber?: string | null;
  toNumber?: string | null;
  callerName?: string | null;
  receiverName?: string | null;
  duration: number; // in seconds
  startTime: string;
  endTime?: string | null;
  recordingUrl?: string | null;
  notes?: string | null;
  leadId?: number | null;
  dealId?: number | null;
  contactId?: number | null;
  companyId?: number | null;
  owner?: {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
  } | null;
  lead?: {
    id: number;
    leadName: string;
    email?: string;
    phone?: string;
  } | null;
  deal?: {
    id: number;
    name: string;
    amount?: number;
  } | null;
  contact?: {
    id: number;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
  } | null;
  company?: {
    id: number;
    name: string;
  } | null;
}

export interface CreateCallLogPayload {
  type?: CallType;
  status?: CallStatus;
  telephonyMedium?: TelephonyMedium;
  fromNumber?: string;
  toNumber?: string;
  callerName?: string;
  receiverName?: string;
  duration?: number;
  startTime?: string;
  endTime?: string;
  recordingUrl?: string;
  notes?: string;
  leadId?: number;
  dealId?: number;
  contactId?: number;
  companyId?: number;
}

export interface UpdateCallLogPayload extends Partial<CreateCallLogPayload> {
  id: number;
}

export interface ListCallLogsParams {
  take?: number;
  skip?: number;
  search?: string;
  type?: CallType;
  status?: CallStatus;
  leadId?: number;
  dealId?: number;
  contactId?: number;
  companyId?: number;
}

export interface ListCallLogsResponse {
  data: ICallLog[];
  totalCount: number;
  count: number;
  take: number;
  skip: number;
}
