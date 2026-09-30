import { Response } from '@/config/http-api/http-api.d';

export enum CompanyStatus {
    ACTIVE = 'Active',
    INACTIVE = 'InActive'
}

export type FilterType = {
  query?: string;
  ownerId?: number;
  status?: CompanyStatus;
}

export type CompaniesSearchRequestType = {
  take: number;
  skip: number;
  filter?: FilterType;
}

export type CompaniesListRequestType = {
  take: number;
  skip: number;
  filter?: FilterType;
}

export type CompanyOwnerType = {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    mobileNumber: string;
    countryCode: string
}

export type CompanyDetailType = {
    id: number;
    name: string;
    domain: string;
    industry: string;
    city: string;
    state: string;
    country: string;
    employeeSize?: string;
    targetSegment?: string;
    accountTier?: string;
    accountStatus?: string;
    primaryUseCase?: string;
    primaryPain?: string;
    strategicLogo?: boolean;
    owner: CompanyOwnerType;
    createdAt: string;
}

export type CompaniesListResponseType = Response<{
  companies: CompanyDetailType[];
  total: number;
}>;

export type CompanySearchedDetailType = Response<{
  id: number;
  name: string;
  domain: string;
}>;

export type CompaniesSearchResponseType = Response<{
  companies: CompanySearchedDetailType[];
}>;

export type CreateCompanyRequestType = {
    name: string;
    domain: string;
    industry: string;
    city: string;
    state: string;
    country: string;
    employeeSize?: string;
    targetSegment?: string;
    accountTier?: string;
    accountStatus?: string;
    primaryUseCase?: string;
    primaryPain?: string;
    strategicLogo?: boolean;
    ownerId: number;
}

export type CreateCompanyResponseType = Response<{
    company: {
      id: number
    }
}>;

export interface UpdateCompanyRequestType {
    id: number;
    name?: string;
    domain?: string;
    industry?: string;
    city?: string;
    state?: string;
    country?: string;
    employeeSize?: string;
    targetSegment?: string;
    accountTier?: string;
    accountStatus?: string;
    primaryUseCase?: string;
    primaryPain?: string;
    strategicLogo?: boolean;
    ownerId?: number;
}

export type UpdateCompanyResponseType = Response<{}>;


export type CompanyDetailRequestType = {
  id: string | undefined;
}

export type CompanyRollupsDealType = {
  id: number;
  name: string;
  amount: number | null;
  currency: string | null;
  closeDate: string | null;
  stageName: string | null;
  stageProbability: number | null;
  updatedAt: string;
};

export type CompanyRollupsType = {
  companyId: number;
  associatedContactCount: number;
  engagedContactCount: number;
  totalMarketingTouches: number;
  lastActivityDate: string | null;
  deals: CompanyRollupsDealType[];
};

export type CompanyRollupsResponseType = CompanyRollupsType;
