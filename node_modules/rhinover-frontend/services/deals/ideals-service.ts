import { Response } from '@/config/http-api/http-api.d';

export type FilterType = {
  query?: string;
  stageId?: number;
  ownerId?: number;
}

export type StageDealsRequestType = {
  take: number;
  skip: number;
  filter?: FilterType;
}

type DealOwner = {
  id: number;
  firstName: string;
  lastName: string;
}

type DealContact = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

type DealCompany = {
  id: number;
  name: string;
}

export type DealType = {
    id: number;
    name: string;
    currency: string;
    amount: number;
    closeDate: Date;
    owner?: DealOwner;
    companies?: DealCompany[];
    contacts?: DealCompany[];
    createdAt: Date;
    updatedAt: Date;
}

export type StageDealsResponseType = {
  deals: DealType[];
  total: number;
}

export type StagesType = {
    id: number;
    name: string;
    deals: DealType[];
}

export type DealsFetchResponseType = Response<{
  stages: StagesType[]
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

export type DealsCreateResponseType = Response<{}>;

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

export type DealsUpdateResponseType = Response<{}>;

export type DealDetailResponseType = Response<{
  id: number;
  name: string;
  pipeline: {
    id: number;
    name: string;
  },
  stage: {
    id: number;
    name: string;
  },
  owner: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    countryCode: string;
    mobileNumber: string;
  },
  currency: string;
  amount: number;
  closeDate: Date;
  type: string;
  priority: string;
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

export type DealAssignCompaniesRequestType = {
  dealId?: number;
  companyIds: number[];
}

export type DealAssignCompaniesResponseType = Response<{}>;


export type AssignDealContactRequestType = {
  dealId: number;
  contactIds: number[];
}

export type AssignDealContactResponseType = Response<{}>;

export type RemoveDealContactRequestType = {
  dealId: number;
  contactId: number;
}

export type RemoveDealContactResponseType = Response<{}>;

export type AssignDealCompanyRequestType = {
  dealId: number;
  companyIds: number[];
}

export type AssignDealCompanyResponseType = Response<{}>;

export type RemoveDealCompanyRequestType = {
  dealId: number;
  companyId: number;
}

export type RemoveDealCompanyResponseType = Response<{}>;

export type UpdateDealContactRoleRequestType = {
  dealId: number;
  contactId: number;
  buyingRole?: string;
  isPrimary?: boolean;
}

export type UpdateDealContactRoleResponseType = Response<{}>;

export type DealNotesRequestParams = {
  id: number;
  take: number;
  skip: number;
}

export type Association = {
    deals?: Array<{
      id: number;
      name: string;
    }>;

    contacts?: Array<{
      id: number;
      firstName: string;
      lastName: string;
    }>

    companies?: Array<{
      id: number;
      name: string;
    }>;
}

export type DealNote = {
    id: number;
    note: string;
    createdBy: {
      id: number;
      firstName: number;
      lastName: number;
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

export type Assignee = {
  id: number;
  firstName: number;
  lastName: number;
  email: string;
}

export type DealTask = {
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
  assignee: Assignee[];
  associations: Association[];
}

export type DealTasksRequestParams = {
  id: number;
  take: number;
  skip: number;
}

export type DealTasksListResponseType = Response<{
  tasks: DealTask[];
  total: number;
}>;


export type DealSearchRequestType = {
  take: number;
  skip: number;
  filter?: FilterType;
}

export type DealSearchedDetailType = {
  id: number;
  name: string;
}

export type DealSearchResponseType = {
  deals: DealSearchedDetailType[];
  total: number;
}
