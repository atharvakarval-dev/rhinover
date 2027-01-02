import { Response } from "@/config/http-api/http-api.d";

export enum CompanyStatus {
  ACTIVE = "Active",
  INACTIVE = "InActive",
}

export interface FilterType {
  query?: string;
  ownerId?: number;
  status?: CompanyStatus;
  archived?: boolean;
}

export interface CompaniesSearchRequestType {
  take: number;
  skip: number;
  filter?: FilterType;
}

export interface CompaniesListRequestType {
  take: number;
  skip: number;
  filter?: FilterType;
}

export interface CompanyOwnerType {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber: string;
  countryCode: string;
}

export interface CompanyDetailType {
  id: number;
  name: string;
  domain: string;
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
  iconUrl?: string;
  iconDarkUrl?: string;
  iconTone?: string;
  description?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  githubUrl?: string;
  enrichmentStatus?: string;
  enrichedAt?: string;
  enrichmentError?: string;
  owner: CompanyOwnerType;
  createdAt: string;
}

export type CompaniesListResponseType = Response<{
  companies: CompanyDetailType[];
  total: number;
}>;

export interface CompanySearchedDetailType {
  id: number;
  name: string;
  domain: string;
}

export type CompaniesSearchResponseType = Response<{
  companies: CompanySearchedDetailType[];
  total: number;
}>;

export interface CreateCompanyRequestType {
  name: string;
  domain: string;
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
  ownerId: number;
  customValues?: Record<string, unknown>;
}

export type CreateCompanyResponseType = Response<{
  company: {
    id: number;
  };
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
  customValues?: Record<string, unknown>;
}

export type UpdateCompanyResponseType = Response<Record<string, unknown>>;

export interface CompanyDetailRequestType {
  id: string | number | undefined;
}

export interface CompanyRollupsDealType {
  id: number;
  name: string;
  amount: number | null;
  currency: string | null;
  closeDate: string | null;
  stageName: string | null;
  stageProbability: number | null;
  updatedAt: string;
}

export interface CompanyRollupsType {
  companyId: number;
  associatedContactCount: number;
  engagedContactCount: number;
  totalMarketingTouches: number;
  lastActivityDate: string | null;
  deals: CompanyRollupsDealType[];
}

export type CompanyRollupsResponseType = CompanyRollupsType;
