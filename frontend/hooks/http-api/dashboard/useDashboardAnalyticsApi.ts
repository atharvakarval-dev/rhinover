import { useQuery } from '@tanstack/react-query';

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

export const useDashboardKpisApi = (query: DashboardAnalyticsQuery) => {
  return useQuery({
    queryKey: ['dashboard-kpis', query],
    queryFn: () => fetchDashboardKpisService(query),
  });
};

export const useDashboardFunnelApi = (query: DashboardAnalyticsQuery) => {
  return useQuery({
    queryKey: ['dashboard-funnel', query],
    queryFn: () => fetchDashboardFunnelService(query),
  });
};

export const useDashboardForecastApi = (query: DashboardAnalyticsQuery) => {
  return useQuery({
    queryKey: ['dashboard-forecast', query],
    queryFn: () => fetchDashboardForecastService(query),
  });
};

export const useDashboardTrendsApi = (query: DashboardAnalyticsQuery) => {
  return useQuery({
    queryKey: ['dashboard-trends', query],
    queryFn: () => fetchDashboardTrendsService(query),
  });
};

export const useDashboardVelocityApi = (query: DashboardAnalyticsQuery) => {
  return useQuery({
    queryKey: ['dashboard-velocity', query],
    queryFn: () => fetchDashboardVelocityService(query),
  });
};

export const useDashboardLostReasonsApi = (query: DashboardAnalyticsQuery) => {
  return useQuery({
    queryKey: ['dashboard-lost-reasons', query],
    queryFn: () => fetchDashboardLostReasonsService(query),
  });
};

export const useDashboardSourcesApi = (query: DashboardAnalyticsQuery) => {
  return useQuery({
    queryKey: ['dashboard-sources', query],
    queryFn: () => fetchDashboardSourcesService(query),
  });
};

export const useDashboardTerritoriesApi = (query: DashboardAnalyticsQuery) => {
  return useQuery({
    queryKey: ['dashboard-territories', query],
    queryFn: () => fetchDashboardTerritoriesService(query),
  });
};

export const useDashboardInsightsApi = (query: DashboardAnalyticsQuery) => {
  return useQuery({
    queryKey: ['dashboard-insights', query],
    queryFn: () => fetchDashboardInsightsService(query),
  });
};

export const useStaleDealsApi = (query: DashboardAnalyticsQuery) => {
  return useQuery({
    queryKey: ['dashboard-stale-deals', query],
    queryFn: () => fetchStaleDealsService(query),
  });
};
