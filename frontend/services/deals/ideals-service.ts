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

export interface DealType {
  id: number;
  name: string;
  currency: string;
  amount: number;
  priority?: "high" | "medium" | "low";
  closeDate: Date;
  owner?: DealOwner;
  companies?: DealCompany[];
  contacts?: DealCompany[];
  createdAt: Date;
  updatedAt: Date;
}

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
  closeDate?: string;
  type?: string;
  priority?: string;
  companyIds?: number[];
  contactIds?: number[];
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
}

export type DealsUpdateResponseType = Response<Record<string, unknown>>;

export type DealDetailResponseType = Response<{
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
  closedLostReason: string;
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
