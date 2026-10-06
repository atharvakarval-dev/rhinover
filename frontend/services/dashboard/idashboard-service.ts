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
    daysInactive: number;
}

export interface StaleDealsResponseType {
    deals: StaleDealType[];
}

export interface DashboardAnalyticsQuery {
    dateRange?: string;
    startDate?: string;
    endDate?: string;
    pipelineId?: number;
    ownerId?: number;
}

export interface KPIDataType {
    value: number;
    previousValue: number;
    delta: number;
}

export interface DashboardKpiResponseType {
    openDeals: KPIDataType;
    pipelineValue: KPIDataType;
    wonRevenue: KPIDataType;
    winRate: KPIDataType;
    averageDealSize: KPIDataType;
    averageSalesCycleDays: KPIDataType;
}

export interface FunnelStageType {
    stageId: number;
    stageName: string;
    dealCount: number;
    totalValue: number;
}

export interface DashboardFunnelResponseType {
    stages: FunnelStageType[];
}

export interface TrendDataPointType {
    dateLabel: string;
    wonDeals: number;
    lostDeals: number;
}

export interface DashboardTrendsResponseType {
    trends: TrendDataPointType[];
}

export interface LeaderboardUserType {
    userId: number;
    firstName: string;
    lastName: string;
    wonDeals: number;
    wonRevenue: number;
    tasksCompleted: number;
}

export interface TopCompanyType {
    companyId: number;
    companyName: string;
    openPipelineValue: number;
}

export interface NewRecordTrendType {
    dateLabel: string;
    newContacts: number;
    newCompanies: number;
}

export interface DashboardInsightsResponseType {
    leaderboard: LeaderboardUserType[];
    topCompanies: TopCompanyType[];
    newRecordsTrend: NewRecordTrendType[];
}
