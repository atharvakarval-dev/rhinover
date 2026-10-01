export interface DashboardStatsType {
    totalDeals: number;
    totalContacts: number;
    totalCompanies: number;
    openDeals: number;
    wonDeals: number;
    lostDeals: number;
    pipelineValue: number;
}

export interface NurtureContactType {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    contactNumber: string;
    contactStatus: string;
    nurtureReason: string;
    marketingTouchCount: number;
    createdAt: string;
}

export interface NurtureContactsResponseType {
    contacts: NurtureContactType[];
}

export interface StaleDealType {
    id: number;
    name: string;
    amount: number | null;
    currency: string | null;
    stageName: string | null;
    ownerName: string | null;
    updatedAt: string;
}

export interface StaleDealsResponseType {
    deals: StaleDealType[];
}
