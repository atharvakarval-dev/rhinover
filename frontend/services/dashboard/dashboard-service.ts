import { apiEndpoints } from '@/constants/api-endpoints';
import handleRequest from '@/services/api-service';

import {
  DashboardStatsType,
  NurtureContactsResponseType,
  StaleDealsResponseType,
  DashboardAnalyticsQuery,
  DashboardKpiResponseType,
  DashboardFunnelResponseType,
  DashboardForecastResponseType,
  DashboardTrendsResponseType,
  DashboardVelocityResponseType,
  DashboardLostReasonsResponseType,
  DashboardSourcesResponseType,
  DashboardTerritoriesResponseType,
  DashboardInsightsResponseType,
} from './idashboard-service';

export const fetchDashboardStatsService = (): Promise<DashboardStatsType> =>
  handleRequest('get', apiEndpoints.dashboardStats);

export const fetchNurtureContactsService = (): Promise<NurtureContactsResponseType> =>
  handleRequest('get', apiEndpoints.dashboardNurtureContacts);

export const fetchStaleDealsService = (
  params?: DashboardAnalyticsQuery
): Promise<StaleDealsResponseType> =>
  handleRequest('get', apiEndpoints.dashboardStaleDeals, params);

export const fetchDashboardKpisService = (
  params?: DashboardAnalyticsQuery
): Promise<DashboardKpiResponseType> =>
  handleRequest('get', apiEndpoints.dashboardAnalyticsKpis, params);

export const fetchDashboardFunnelService = (
  params?: DashboardAnalyticsQuery
): Promise<DashboardFunnelResponseType> =>
  handleRequest('get', apiEndpoints.dashboardAnalyticsFunnel, params);

export const fetchDashboardForecastService = (
  params?: DashboardAnalyticsQuery
): Promise<DashboardForecastResponseType> =>
  handleRequest('get', apiEndpoints.dashboardAnalyticsForecast, params);

export const fetchDashboardTrendsService = (
  params?: DashboardAnalyticsQuery
): Promise<DashboardTrendsResponseType> =>
  handleRequest('get', apiEndpoints.dashboardAnalyticsTrends, params);

export const fetchDashboardVelocityService = (
  params?: DashboardAnalyticsQuery
): Promise<DashboardVelocityResponseType> =>
  handleRequest('get', apiEndpoints.dashboardAnalyticsVelocity, params);

export const fetchDashboardLostReasonsService = (
  params?: DashboardAnalyticsQuery
): Promise<DashboardLostReasonsResponseType> =>
  handleRequest('get', apiEndpoints.dashboardAnalyticsLostReasons, params);

export const fetchDashboardSourcesService = (
  params?: DashboardAnalyticsQuery
): Promise<DashboardSourcesResponseType> =>
  handleRequest('get', apiEndpoints.dashboardAnalyticsSources, params);

export const fetchDashboardTerritoriesService = (
  params?: DashboardAnalyticsQuery
): Promise<DashboardTerritoriesResponseType> =>
  handleRequest('get', apiEndpoints.dashboardAnalyticsTerritories, params);

export const fetchDashboardInsightsService = (
  params?: DashboardAnalyticsQuery
): Promise<DashboardInsightsResponseType> =>
  handleRequest('get', apiEndpoints.dashboardAnalyticsInsights, params);
