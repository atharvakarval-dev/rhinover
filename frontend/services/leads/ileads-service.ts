export type LeadStatus =
  | 'NEW'
  | 'CONTACTED'
  | 'IN_PROGRESS'
  | 'QUALIFIED'
  | 'UNQUALIFIED'
  | 'LOST';

export type LeadTemperature = 'HOT' | 'WARM' | 'COLD';

export interface LeadType {
  id: number;
  firstName?: string | null;
  lastName?: string | null;
  leadName: string;
  email?: string | null;
  phone?: string | null;
  jobTitle?: string | null;
  companyName?: string | null;
  website?: string | null;
  industry?: string | null;
  territory?: string | null;
  country?: string | null;
  city?: string | null;
  source?: string | null;
  status: LeadStatus;
  leadScore: number;
  leadTemperature: LeadTemperature;
  annualRevenue?: string | null;
  noOfEmployees?: string | null;
  converted: boolean;
  convertedAt?: string | null;
  convertedDealId?: number | null;
  convertedContactId?: number | null;
  convertedCompanyId?: number | null;
  lostReason?: string | null;
  lostNotes?: string | null;
  slaPolicyId?: number | null;
  slaStatus?: 'PENDING' | 'MET' | 'BREACHED' | 'NOT_APPLICABLE';
  slaDueAt?: string | null;
  firstResponseAt?: string | null;
  slaBreachedAt?: string | null;
  organizationId: number;
  ownerId?: number | null;
  createdAt: string;
  updatedAt: string;
  owner?: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  } | null;
  convertedDeal?: {
    id: number;
    name: string;
    amount?: number | null;
  } | null;
}

export interface LeadKanbanColumnType {
  status: LeadStatus;
  count: number;
  items: LeadType[];
}

export interface LeadsListRequestType {
  search?: string;
  status?: LeadStatus;
  temperature?: LeadTemperature;
  source?: string;
  ownerId?: number;
  converted?: boolean | string;
  archived?: boolean;
  skip?: number;
  take?: number;
}

export interface LeadsListResponseType {
  data: LeadType[];
  total: number;
  skip: number;
  take: number;
}

export interface CreateLeadRequestType {
  customValues?: Record<string, unknown>;
  firstName?: string;
  lastName?: string;
  leadName?: string;
  email?: string;
  phone?: string;
  jobTitle?: string;
  companyName?: string;
  website?: string;
  industry?: string;
  territory?: string;
  source?: string;
  status?: LeadStatus;
  leadScore?: number;
  leadTemperature?: LeadTemperature;
  annualRevenue?: string;
  noOfEmployees?: string;
  ownerId?: number;
}

export interface UpdateLeadRequestType extends Partial<CreateLeadRequestType> {
  id: number;
  lostReason?: string;
  lostNotes?: string;
}

export interface ConvertToDealRequestType {
  leadId: number;
  pipelineId: number;
  stageId: number;
  dealName?: string;
  amount?: number;
  currency?: string;
  closeDate?: string;
  ownerId?: number;
  existingCompanyId?: number;
  createCompany?: boolean;
  companyName?: string;
  existingContactId?: number;
  createContact?: boolean;
}

export interface ConvertToDealResponseType {
  lead: LeadType;
  deal: {
    id: number;
    name: string;
    pipelineId: number;
    stageId: number;
    amount: number;
    currency: string;
  };
  contact?: {
    id: number;
    firstName: string;
    lastName?: string;
    email: string;
  } | null;
  company?: {
    id: number;
    name: string;
    domain?: string;
  } | null;
}
