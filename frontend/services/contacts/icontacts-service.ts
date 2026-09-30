import { Response } from '@/config/http-api/http-api.d';

export enum ContactStatus {
    ACTIVE = 'Active',
    INACTIVE = 'InActive'
}

export type FilterType = {
  query?: string;
  ownerId?: number;
  companyId?: number;
}

export type ContactsSearchRequestType = {
  take: number;
  skip: number;
  filter?: FilterType;
}

export type ContactSearchedDetailType = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
}

export type ContactsSearchResponseType = {
  contacts: ContactSearchedDetailType[];
  total: number;
}

export type ContactsListRequestType = {
  take: number;
  skip: number;
  filter?: FilterType;
}

export type ContactDetailType = {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    contactNumber: string;
    jobTitle?: string;
    department?: string;
    company?: string;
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

export type CreateContactRequestType = {
    firstName: string;
    lastName?: string;
    email: string;
    contactNumber?: string;
    jobTitle?: string;
    department?: string;
    company?: string;
    city?: string;
    state?: string;
    country?: string;
    contactStatus?: string;
    originalSource?: string;
    originalSourceDetail?: string;
    ownerId: number;
}

export type CreateContactResponseType = Response<{
  contact: {
    id: number;
  }
}>;

export interface UpdateContactRequestType {
    id: number;
    firstName?: string;
    lastName?: string;
    email?: string;
    contactNumber?: string;
    jobTitle?: string;
    department?: string;
    company?: string;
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
}

export type UpdateContactResponseType = Response<{}>;

export type ContactDetailRequestType = {
  id: string | undefined;
}
