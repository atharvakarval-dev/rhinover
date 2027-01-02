import { keepPreviousData, useQuery } from '@tanstack/react-query';

import {
  fetchDashboardKpisService,
  fetchDashboardFunnelService,
  fetchDashboardForecastService,
  fetchDashboardTrendsService,
  fetchDashboardVelocityService,
  fetchDashboardLostReasonsService,
  fetchDashboardSourcesService,
  fetchDashboardTerritoriesService,
  fetchDashboardInsightsService,
  fetchStaleDealsService,
} from '@/services/dashboard/dashboard-service';
import { DashboardAnalyticsQuery } from '@/services/dashboard/idashboard-service';

const DASHBOARD_QUERY_OPTIONS = {
  staleTime: 60_000,
  gcTime: 10 * 60_000,
  placeholderData: keepPreviousData,
  refetchOnWindowFocus: false,
} as const;

export const useDashboardKpisApi = (query: DashboardAnalyticsQuery, enabled = true) => {
  return useQuery({
    queryKey: ['dashboard-kpis', query],
    queryFn: () => fetchDashboardKpisService(query),
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
};

export const useDashboardFunnelApi = (query: DashboardAnalyticsQuery, enabled = true) => {
  return useQuery({
    queryKey: ['dashboard-funnel', query],
    queryFn: () => fetchDashboardFunnelService(query),
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
};

export const useDashboardForecastApi = (query: DashboardAnalyticsQuery, enabled = true) => {
  return useQuery({
    queryKey: ['dashboard-forecast', query],
    queryFn: () => fetchDashboardForecastService(query),
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
};

export const useDashboardTrendsApi = (query: DashboardAnalyticsQuery, enabled = true) => {
  return useQuery({
    queryKey: ['dashboard-trends', query],
    queryFn: () => fetchDashboardTrendsService(query),
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
};

export const useDashboardVelocityApi = (query: DashboardAnalyticsQuery, enabled = true) => {
  return useQuery({
    queryKey: ['dashboard-velocity', query],
    queryFn: () => fetchDashboardVelocityService(query),
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
};

export const useDashboardLostReasonsApi = (query: DashboardAnalyticsQuery, enabled = true) => {
  return useQuery({
    queryKey: ['dashboard-lost-reasons', query],
    queryFn: () => fetchDashboardLostReasonsService(query),
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
};

export const useDashboardSourcesApi = (query: DashboardAnalyticsQuery, enabled = true) => {
  return useQuery({
    queryKey: ['dashboard-sources', query],
    queryFn: () => fetchDashboardSourcesService(query),
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
};

export const useDashboardTerritoriesApi = (query: DashboardAnalyticsQuery, enabled = true) => {
  return useQuery({
    queryKey: ['dashboard-territories', query],
    queryFn: () => fetchDashboardTerritoriesService(query),
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
};

export const useDashboardInsightsApi = (query: DashboardAnalyticsQuery, enabled = true) => {
  return useQuery({
    queryKey: ['dashboard-insights', query],
    queryFn: () => fetchDashboardInsightsService(query),
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
};

export const useStaleDealsApi = (query: DashboardAnalyticsQuery, enabled = true) => {
  return useQuery({
    queryKey: ['dashboard-stale-deals', query],
    queryFn: () => fetchStaleDealsService(query),
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
};
