'use client';

import { useCurrencySettingsQuery } from "@/hooks/http-api/currency/useCurrencySettingsApi";
import React, { useCallback, useState } from 'react';
import { Container } from '@/components/common/container';
import { DashboardAnalyticsQuery } from '@/services/dashboard/idashboard-service';
import {
  useDashboardKpisApi,
  useDashboardFunnelApi,
  useDashboardForecastApi,
  useDashboardTrendsApi,
  useDashboardVelocityApi,
  useDashboardLostReasonsApi,
  useDashboardSourcesApi,
  useDashboardTerritoriesApi,
  useDashboardInsightsApi,
} from '@/hooks/http-api/dashboard/useDashboardAnalyticsApi';

import { DashboardHeader, DashboardTab } from './components/dashboard-header';
import { DashboardKpiRow } from './components/dashboard-kpi-row';
import { DashboardForecastCard } from './components/dashboard-forecast-card';
import { DashboardFunnelVelocityCard } from './components/dashboard-funnel-velocity-card';
import { DashboardWinLossCard } from './components/dashboard-win-loss-card';
import { DashboardChartsRow } from './components/dashboard-charts-row';
import { DashboardActionRow } from './components/dashboard-action-row';
import { DashboardInsightsRow } from './components/dashboard-insights-row';
import { DashboardGoalsCard } from './components/dashboard-goals-card';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [filters, setFilters] = useState<DashboardAnalyticsQuery>({
    dateRange: 'THIS_WEEK',
  });

  const handleFilterChange = useCallback((newFilters: Partial<DashboardAnalyticsQuery>) => {
    setFilters(prev => {
      let hasChanged = false;
      for (const key in newFilters) {
        if (prev[key as keyof DashboardAnalyticsQuery] !== newFilters[key as keyof DashboardAnalyticsQuery]) {
          hasChanged = true;
          break;
        }
      }
      return hasChanged ? { ...prev, ...newFilters } : prev;
    });
  }, []);

  const isOverview = activeTab === 'overview';
  const showForecast = isOverview || activeTab === 'forecast';
  const showFunnel = isOverview || activeTab === 'funnel';
  const showWinLoss = activeTab === 'winloss';
  const showTeam = activeTab === 'team';

  const {
    data: kpiData,
    isLoading: kpiLoading,
    isError: kpiError,
    refetch: refetchKpis,
    isFetching: isKpiFetching,
  } = useDashboardKpisApi(filters, true);

  const allowSecondaryOverview = isOverview && !kpiLoading;

  const {
    data: funnelData,
    isLoading: funnelLoading,
    isError: funnelError,
    refetch: refetchFunnel,
  } = useDashboardFunnelApi(filters, showFunnel);

  const {
    data: forecastData,
    isLoading: forecastLoading,
    isError: forecastError,
    refetch: refetchForecast,
  } = useDashboardForecastApi(filters, showForecast);

  const {
    data: trendsData,
    isLoading: trendsLoading,
    isError: trendsError,
    refetch: refetchTrends,
  } = useDashboardTrendsApi(filters, showForecast);

  const {
    data: velocityData,
    isLoading: velocityLoading,
    isError: velocityError,
    refetch: refetchVelocity,
  } = useDashboardVelocityApi(filters, showFunnel);

  const {
    data: lostReasonsData,
    isLoading: lostReasonsLoading,
    isError: lostReasonsError,
    refetch: refetchLostReasons,
  } = useDashboardLostReasonsApi(filters, allowSecondaryOverview || showWinLoss);

  const {
    data: sourcesData,
    isLoading: sourcesLoading,
    isError: sourcesError,
    refetch: refetchSources,
  } = useDashboardSourcesApi(filters, allowSecondaryOverview || showWinLoss);

  const {
    data: territoriesData,
    isLoading: territoriesLoading,
    isError: territoriesError,
    refetch: refetchTerritories,
  } = useDashboardTerritoriesApi(filters, allowSecondaryOverview || showWinLoss);

  const {
    data: insightsData,
    isLoading: insightsLoading,
    isError: insightsError,
    refetch: refetchInsights,
  } = useDashboardInsightsApi(filters, allowSecondaryOverview || showTeam);

  const handleRefresh = useCallback(() => {
    refetchKpis();
    if (showForecast) {
      refetchForecast();
      refetchTrends();
    }
    if (showFunnel) {
      refetchFunnel();
      refetchVelocity();
    }
    if (isOverview || showWinLoss) {
      refetchLostReasons();
      refetchSources();
      refetchTerritories();
    }
    if (isOverview || showTeam) {
      refetchInsights();
    }
  }, [
    isOverview,
    showForecast,
    showFunnel,
    showWinLoss,
    showTeam,
    refetchKpis,
    refetchFunnel,
    refetchForecast,
    refetchTrends,
    refetchVelocity,
    refetchLostReasons,
    refetchSources,
    refetchTerritories,
    refetchInsights,
  ]);

  const { data: currencySettings } = useCurrencySettingsQuery();
  return (
    <Container className="w-full min-h-full h-fit pb-12">
      {Boolean(currencySettings?.unconverted.count) && <div role="alert" className="rounded border border-amber-300 bg-amber-50 p-3 text-sm">Some deals have no conversion rate. Monetary totals exclude unconverted amounts. <a href="/settings/currencies" className="underline">Configure rates</a>.</div>}
      <DashboardHeader
        filters={filters}
        onFilterChange={handleFilterChange}
        onRefresh={handleRefresh}
        isRefreshing={isKpiFetching}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        kpiData={kpiData}
      />
      
      {/* 1. Primary Executive KPI pulse (Always visible for instant performance context) */}
      <DashboardKpiRow data={kpiData} isLoading={kpiLoading} isError={kpiError} />

      {/* 2. Dynamic Tabbed Sections */}
      {activeTab === 'overview' && (
        <>
          <DashboardGoalsCard filters={filters} />
          <DashboardForecastCard
            data={forecastData}
            isLoading={forecastLoading}
            isError={forecastError}
          />
          <DashboardFunnelVelocityCard
            funnelData={funnelData}
            funnelLoading={funnelLoading}
            funnelError={funnelError}
            velocityData={velocityData}
            velocityLoading={velocityLoading}
            velocityError={velocityError}
          />
          <DashboardChartsRow
            trendsData={trendsData}
            trendsLoading={trendsLoading}
            trendsError={trendsError}
          />
          <DashboardWinLossCard
            lostReasonsData={lostReasonsData}
            lostReasonsLoading={lostReasonsLoading}
            lostReasonsError={lostReasonsError}
            sourcesData={sourcesData}
            sourcesLoading={sourcesLoading}
            sourcesError={sourcesError}
            territoriesData={territoriesData}
            territoriesLoading={territoriesLoading}
            territoriesError={territoriesError}
          />
          <DashboardInsightsRow
            data={insightsData}
            isLoading={insightsLoading}
            isError={insightsError}
          />
          <DashboardActionRow filters={filters} />
        </>
      )}

      {activeTab === 'forecast' && (
        <>
          <DashboardForecastCard
            data={forecastData}
            isLoading={forecastLoading}
            isError={forecastError}
          />
          <DashboardChartsRow
            trendsData={trendsData}
            trendsLoading={trendsLoading}
            trendsError={trendsError}
          />
        </>
      )}

      {activeTab === 'funnel' && (
        <DashboardFunnelVelocityCard
          funnelData={funnelData}
          funnelLoading={funnelLoading}
          funnelError={funnelError}
          velocityData={velocityData}
          velocityLoading={velocityLoading}
          velocityError={velocityError}
        />
      )}

      {activeTab === 'winloss' && (
        <DashboardWinLossCard
          lostReasonsData={lostReasonsData}
          lostReasonsLoading={lostReasonsLoading}
          lostReasonsError={lostReasonsError}
          sourcesData={sourcesData}
          sourcesLoading={sourcesLoading}
          sourcesError={sourcesError}
          territoriesData={territoriesData}
          territoriesLoading={territoriesLoading}
          territoriesError={territoriesError}
        />
      )}

      {activeTab === 'team' && (
        <>
          <DashboardInsightsRow
            data={insightsData}
            isLoading={insightsLoading}
            isError={insightsError}
          />
          <DashboardActionRow filters={filters} />
        </>
      )}
    </Container>
  );
};

export default Dashboard;
