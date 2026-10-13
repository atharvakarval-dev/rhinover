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
    totalLeads: KPIDataType;
    openDeals: KPIDataType;
    wonDeals: KPIDataType;
    pipelineValue: KPIDataType;
    wonRevenue: KPIDataType;
    winRate: KPIDataType;
    averageDealSize: KPIDataType;
    averageOngoingDealValue: KPIDataType;
    averageTimeToCloseLeadDays: KPIDataType;
    averageSalesCycleDays: KPIDataType;
}

export interface FunnelStageType {
    stageId: number | string;
    stageName: string;
    type: string;
    dealCount: number;
    totalValue: number;
    conversionRate: number;
    overallConversionRate: number;
}

export interface DashboardFunnelResponseType {
    stages: FunnelStageType[];
    totalLeads: number;
    totalWon: number;
    overallLeadToWonRate: number;
}

export interface ForecastMonthType {
    month: string;
    forecasted: number;
    actual: number;
    pipeline: number;
}

export interface DashboardForecastResponseType {
    forecast: ForecastMonthType[];
    totalForecasted: number;
    totalActual: number;
    totalPipeline: number;
    monthlyRunRate: number;
}

export interface TrendDataPointType {
    dateLabel: string;
    leads: number;
    deals: number;
    wonDeals: number;
    lostDeals: number;
    wonRevenue: number;
}

export interface DashboardTrendsResponseType {
    trends: TrendDataPointType[];
}

export interface StageVelocityItemType {
    stageId: number;
    stageName: string;
    averageDaysInStage: number;
    dealCount: number;
    totalValue: number;
}

export interface DashboardVelocityResponseType {
    stages: StageVelocityItemType[];
    averageSalesCycleDays: number;
    longestStageName: string;
}

export interface LostReasonItemType {
    reason: string;
    dealCount: number;
    totalValue: number;
    percentage: number;
}

export interface DashboardLostReasonsResponseType {
    reasons: LostReasonItemType[];
    totalLostDeals: number;
    totalLostValue: number;
}

export interface LeadSourceItemType {
    source: string;
    count: number;
    percentage: number;
}

export interface DealSourceItemType {
    source: string;
    dealCount: number;
    totalValue: number;
    percentage: number;
}

export interface DashboardSourcesResponseType {
    leadSources: LeadSourceItemType[];
    dealSources: DealSourceItemType[];
}

export interface TerritoryItemType {
    territory: string;
    dealCount: number;
    totalValue: number;
    percentage: number;
}

export interface DashboardTerritoriesResponseType {
    territories: TerritoryItemType[];
    totalDeals: number;
    totalValue: number;
}

export interface LeaderboardUserType {
    userId: number;
    firstName: string;
    lastName: string;
    avatar: string | null;
    wonDeals: number;
    wonRevenue: number;
    openPipelineValue: number;
    winRate: number;
    tasksCompleted: number;
    callsLogged: number;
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
