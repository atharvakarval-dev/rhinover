import { useQuery } from '@tanstack/react-query';

import {
  fetchDashboardKpisService,
  fetchDashboardFunnelService,
  fetchDashboardTrendsService,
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

export const useDashboardTrendsApi = (query: DashboardAnalyticsQuery) => {
  return useQuery({
    queryKey: ['dashboard-trends', query],
    queryFn: () => fetchDashboardTrendsService(query),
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
