import { Response } from "@/config/http-api/http-api.d";

export interface FilterType {
  query?: string;
  stageId?: number;
  ownerId?: number;
}

export interface StageDealsRequestType {
  take: number;
  skip: number;
  filter?: FilterType;
}

interface DealOwner {
  id: number;
  firstName: string;
  lastName: string;
}

interface DealContact {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

interface DealCompany {
  id: number;
  name: string;
}

export interface DealItemType {
  id?: number;
  dealId?: number;
  productId?: number;
  name: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  discountPercentage?: number;
  taxPercentage?: number;
  amount?: number;
  product?: {
    id: number;
    name: string;
    sku: string;
  };
}

export interface DealType {
  id: number;
  name: string;
  currency: string;
  amount: number;
  probability?: number;
  expectedDealValue?: number;
  priority?: "high" | "medium" | "low";
  closeDate: Date;
  stageId?: number;
  pipelineId?: number;
  stage?: { id: number; name: string };
  pipeline?: { id: number; name: string };
  closedLostReason?: string;
  closedLostNotes?: string;
  owner?: DealOwner;
  companies?: DealCompany[];
  contacts?: DealContact[];
  dealItems?: DealItemType[];
  items?: DealItemType[];
  slaPolicyId?: number | null;
  slaStatus?: "PENDING" | "MET" | "BREACHED" | "NOT_APPLICABLE" | null;
  slaDueAt?: string | null;
  firstResponseAt?: string | null;
  stageEnteredAt?: string | null;
  stageDwellDueAt?: string | null;
  stageDwellStatus?: "PENDING" | "BREACHED" | "NOT_APPLICABLE" | null;
  stageDwellBreachedAt?: string | null;
  source?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ListDealsRequestType {
  search?: string;
  pipelineId?: number;
  stageId?: number;
  ownerId?: number;
  priority?: string;
  type?: string;
  archived?: boolean;
  skip?: number;
  take?: number;
}

export type ListDealsResponseType = Response<{
  data: DealType[];
  total: number;
  skip: number;
  take: number;
}>;

export interface StageDealsResponseType {
  deals: DealType[];
  total: number;
}

export interface StagesType {
  id: number;
  name: string;
  deals: DealType[];
}

export type DealsFetchResponseType = Response<{
  stages: StagesType[];
}>;

export interface DealsCreateRequestType {
  name: string;
  pipelineId: number;
  stageId: number;
  ownerId: number;
  currency?: string;
  amount?: number;
  probability?: number;
  expectedDealValue?: number;
  closeDate?: string;
  type?: string;
  priority?: string;
  companyIds?: number[];
  contactIds?: number[];
  closedLostReason?: string;
  closedLostNotes?: string;
  items?: DealItemType[];
}

export type DealsCreateResponseType = Response<Record<string, unknown>>;

export interface DealsUpdateRequestType {
  id: number;
  name?: string;
  pipelineId?: number;
  stageId?: number;
  ownerId?: number;
  currency?: string;
  amount?: number;
  probability?: number;
  expectedDealValue?: number;
  closeDate?: string;
  type?: string;
  priority?: string | null;
  fromStageId?: number;
  // Next steps
  nextStep?: string;
  nextStepDate?: string;
  // Qualification
  primaryUseCase?: string;
  painDesiredOutcome?: string;
  urgency?: string;
  decisionMakerAccess?: boolean;
  budgetStrategicValue?: string;
  partnershipCapacity?: string;
  // Technical / contract
  technicalRequirements?: string;
  engagementType?: string;
  proposalDate?: string;
  contractDate?: string;
  closedLostReason?: string;
  closedLostNotes?: string;
  items?: DealItemType[];
}

export type DealsUpdateResponseType = Response<Record<string, unknown>>;

export type DealDetailResponseType = Response<{
  deletedAt?: string | null;
  id: number;
  name: string;
  pipeline: {
    id: number;
    name: string;
  };
  stage: {
    id: number;
    name: string;
  };
  owner: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    countryCode: string;
    mobileNumber: string;
  };
  currency: string;
  amount: number;
  probability?: number;
  expectedDealValue?: number;
  closeDate: Date;
  type: string;
  priority: "high" | "medium" | "low";
  createdAt: Date;
  updatedAt: Date;
  // Next steps
  nextStep: string;
  nextStepDate: string;
  // Qualification
  primaryUseCase: string;
  painDesiredOutcome: string;
  urgency: string;
  decisionMakerAccess: boolean;
  budgetStrategicValue: string;
  partnershipCapacity: string;
  // Technical / contract
  technicalRequirements: string;
  engagementType: string;
  proposalDate: string;
  contractDate: string;
  closedLostReason?: string;
  closedLostNotes?: string;
  dealItems?: DealItemType[];
  items?: DealItemType[];
  companies: {
    id: number;
    name: string;
    isPrimary: boolean;
  }[];
  contacts: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    contactNumber?: string;
    jobTitle: string;
    isPrimary: boolean;
    buyingRole: string | null;
  }[];
}>;

export interface DealAssignCompaniesRequestType {
  dealId?: number;
  companyIds: number[];
}

export type DealAssignCompaniesResponseType = Response<Record<string, unknown>>;

export interface AssignDealContactRequestType {
  dealId: number;
  contactIds: number[];
}

export type AssignDealContactResponseType = Response<Record<string, unknown>>;

export interface RemoveDealContactRequestType {
  dealId: number;
  contactId: number;
}

export type RemoveDealContactResponseType = Response<Record<string, unknown>>;

export interface AssignDealCompanyRequestType {
  dealId: number;
  companyIds: number[];
}

export type AssignDealCompanyResponseType = Response<Record<string, unknown>>;

export interface RemoveDealCompanyRequestType {
  dealId: number;
  companyId: number;
}

export type RemoveDealCompanyResponseType = Response<Record<string, unknown>>;

export interface UpdateDealContactRoleRequestType {
  dealId: number;
  contactId: number;
  buyingRole?: string;
  isPrimary?: boolean;
}

export type UpdateDealContactRoleResponseType = Response<
  Record<string, unknown>
>;

export interface DealNotesRequestParams {
  id: number;
  take: number;
  skip: number;
}

export interface AssociationRecord {
  id: number;
  associationId?: number;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface Association {
  deals?: AssociationRecord[];
  contacts?: AssociationRecord[];
  companies?: AssociationRecord[];
}

export interface DealNote {
  id: number;
  note: string;
  createdBy: {
    id: number;
    firstName: string;
    lastName: string;
  };
  createdAt: Date;
  associations: Association;
  files: Array<{
    id: number;
    originalName: string;
  }>;
}

export type DealNotesListResponseType = Response<{
  notes: DealNote[];
  total: number;
}>;

export interface Assignee {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export interface DealTask {
  id: number;
  title: string;
  createdBy: {
    id: number;
    firstName: number;
    lastName: number;
  };
  createdAt: Date;
  type: string;
  priority: string;
  note: string;
  dueOn: Date;
  remindAt?: Date;
  status: string;
  assignee?: Assignee;
  associations: Association;
}

export interface DealTasksRequestParams {
  id: number;
  take: number;
  skip: number;
}

export type DealTasksListResponseType = Response<{
  tasks: DealTask[];
  total: number;
}>;

export interface DealSearchRequestType {
  take: number;
  skip: number;
  filter?: FilterType;
}

export interface DealSearchedDetailType {
  id: number;
  name: string;
}

export interface DealSearchResponseType {
  deals: DealSearchedDetailType[];
  total: number;
}
