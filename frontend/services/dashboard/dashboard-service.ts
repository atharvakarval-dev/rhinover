import { apiEndpoints } from '@/constants/api-endpoints';
import handleRequest from '@/services/api-service';

import {
  DashboardStatsType,
  NurtureContactsResponseType,
  StaleDealsResponseType,
  DashboardAnalyticsQuery,
  DashboardKpiResponseType,
  DashboardFunnelResponseType,
  DashboardTrendsResponseType,
  DashboardInsightsResponseType,
} from './idashboard-service';

export const fetchDashboardStatsService = (): Promise<DashboardStatsType> =>
  handleRequest('get', apiEndpoints.dashboardStats);

export const fetchNurtureContactsService = (): Promise<NurtureContactsResponseType> =>
  handleRequest('get', apiEndpoints.dashboardNurtureContacts);

export const fetchStaleDealsService = (
  params?: DashboardAnalyticsQuery
): Promise<StaleDealsResponseType> =>
  handleRequest('get', apiEndpoints.dashboardStaleDeals, { params });

export const fetchDashboardKpisService = (
  params?: DashboardAnalyticsQuery
): Promise<DashboardKpiResponseType> =>
  handleRequest('get', apiEndpoints.dashboardAnalyticsKpis, { params });

export const fetchDashboardFunnelService = (
  params?: DashboardAnalyticsQuery
): Promise<DashboardFunnelResponseType> =>
  handleRequest('get', apiEndpoints.dashboardAnalyticsFunnel, { params });

export const fetchDashboardTrendsService = (
  params?: DashboardAnalyticsQuery
): Promise<DashboardTrendsResponseType> =>
  handleRequest('get', apiEndpoints.dashboardAnalyticsTrends, { params });

export const fetchDashboardInsightsService = (
  params?: DashboardAnalyticsQuery
): Promise<DashboardInsightsResponseType> =>
  handleRequest('get', apiEndpoints.dashboardAnalyticsInsights, { params });
