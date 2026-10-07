'use client';

import React, { useState } from 'react';
import { Container } from '@/components/common/container';
import { DashboardAnalyticsQuery } from '@/services/dashboard/idashboard-service';
import { useDashboardKpisApi, useDashboardFunnelApi, useDashboardTrendsApi, useDashboardInsightsApi } from '@/hooks/http-api/dashboard/useDashboardAnalyticsApi';

import { DashboardHeader } from './components/dashboard-header';
import { DashboardKpiRow } from './components/dashboard-kpi-row';
import { DashboardChartsRow } from './components/dashboard-charts-row';
import { DashboardActionRow } from './components/dashboard-action-row';
import { DashboardInsightsRow } from './components/dashboard-insights-row';

const Dashboard = () => {
  const [filters, setFilters] = useState<DashboardAnalyticsQuery>({
    dateRange: 'THIS_WEEK',
  });

  const handleFilterChange = (newFilters: Partial<DashboardAnalyticsQuery>) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  const { data: kpiData, isLoading: kpiLoading, isError: kpiError } = useDashboardKpisApi(filters);
  const { data: funnelData, isLoading: funnelLoading, isError: funnelError } = useDashboardFunnelApi(filters);
  const { data: trendsData, isLoading: trendsLoading, isError: trendsError } = useDashboardTrendsApi(filters);
  const { data: insightsData, isLoading: insightsLoading, isError: insightsError } = useDashboardInsightsApi(filters);

  return (
    <Container className="w-full min-h-full h-fit pb-10">
      <DashboardHeader filters={filters} onFilterChange={handleFilterChange} />
      
      <DashboardKpiRow data={kpiData} isLoading={kpiLoading} isError={kpiError} />
      
      <DashboardChartsRow 
        funnelData={funnelData} funnelLoading={funnelLoading} funnelError={funnelError}
        trendsData={trendsData} trendsLoading={trendsLoading} trendsError={trendsError}
      />
      
      <DashboardActionRow filters={filters} />
      
      <DashboardInsightsRow data={insightsData} isLoading={insightsLoading} isError={insightsError} />
      
    </Container>
  );
};

export default Dashboard;
