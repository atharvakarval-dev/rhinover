import { Response } from "@/config/http-api/http-api.d";

export enum ContactStatus {
  ACTIVE = "Active",
  INACTIVE = "InActive",
}

export interface FilterType {
  query?: string;
  ownerId?: number;
  companyId?: number;
  archived?: boolean;
}

export interface ContactsSearchRequestType {
  take: number;
  skip: number;
  filter?: FilterType;
}

export interface ContactSearchedDetailType {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
}

export interface ContactsSearchResponseType {
  contacts: ContactSearchedDetailType[];
  total: number;
}

export interface ContactsListRequestType {
  take: number;
  skip: number;
  filter?: FilterType;
}

export interface ContactDetailType {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  contactNumber: string;
  jobTitle?: string;
  department?: string;
  companyName?: string;
  companyId?: number;
  city?: string;
  state?: string;
  country?: string;
  // Lead management
  contactStatus?: string;
  nurtureReason?: string;
  reEngagementDate?: string;
  disqualificationReason?: string;
  disqualificationNotes?: string;
  // Attribution
  originalSource?: string;
  originalSourceDetail?: string;
  firstTouchCampaign?: string;
  latestSource?: string;
  latestSourceDetail?: string;
  latestTouchCampaign?: string;
  // Activity rollups
  marketingTouchCount?: number;
  lastMarketingActivityDate?: string;
  lastMarketingActivityType?: string;
  lastSalesActivityDate?: string;
  nextActivityDate?: string;
  imageUrl?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  githubUrl?: string;
  seniority?: string;
  function?: string;
  enrichmentStatus?: string;
  enrichedAt?: string;
  enrichmentError?: string;
  createdAt: string;
  owner?: {
    id: number;
    firstName: string;
    lastName: string;
  };
}

export type ContactsListResponseType = Response<{
  contacts: ContactDetailType[];
  total: number;
}>;

export interface CreateContactRequestType {
  firstName: string;
  lastName?: string;
  email: string;
  contactNumber?: string;
  jobTitle?: string;
  department?: string;
  companyName?: string;
  companyId?: number;
  city?: string;
  state?: string;
  country?: string;
  contactStatus?: string;
  originalSource?: string;
  originalSourceDetail?: string;
  ownerId: number;
  customValues?: Record<string, unknown>;
}

export type CreateContactResponseType = Response<{
  contact: {
    id: number;
  };
}>;

export interface UpdateContactRequestType {
  id: number;
  firstName?: string;
  lastName?: string;
  email?: string;
  contactNumber?: string;
  jobTitle?: string;
  department?: string;
  companyName?: string;
  companyId?: number | null;
  city?: string;
  state?: string;
  country?: string;
  contactStatus?: string;
  nurtureReason?: string;
  reEngagementDate?: string;
  disqualificationReason?: string;
  disqualificationNotes?: string;
  originalSource?: string;
  originalSourceDetail?: string;
  latestSource?: string;
  latestSourceDetail?: string;
  nextActivityDate?: string;
  ownerId?: number;
  customValues?: Record<string, unknown>;
}

export type UpdateContactResponseType = Response<Record<string, unknown>>;

export interface ContactDetailRequestType {
  id: string | number | null | undefined;
}
