export type DashboardStatsType = {
    totalDeals: number;
    totalContacts: number;
    totalCompanies: number;
    openDeals: number;
    wonDeals: number;
    lostDeals: number;
    pipelineValue: number;
};

export type NurtureContactType = {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    contactNumber: string;
    contactStatus: string;
    nurtureReason: string;
    marketingTouchCount: number;
    createdAt: string;
};

export type NurtureContactsResponseType = {
    contacts: NurtureContactType[];
};

export type StaleDealType = {
    id: number;
    name: string;
    amount: number | null;
    currency: string | null;
    stageName: string | null;
    ownerName: string | null;
    updatedAt: string;
};

export type StaleDealsResponseType = {
    deals: StaleDealType[];
};
