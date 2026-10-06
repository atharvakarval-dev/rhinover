import React from 'react';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/common/text';
import { Spinner } from '@/components/ui/spinner';
import { formatAmount } from '@/utils/currency';
import { ArrowUpRight, ArrowDownRight, Minus, AlertCircle } from 'lucide-react';
import { DashboardKpiResponseType } from '@/services/dashboard/idashboard-service';

interface DashboardKpiRowProps {
  data?: DashboardKpiResponseType;
  isLoading: boolean;
  isError: boolean;
}

const KpiCard = ({ title, value, delta, format = 'number' }: { title: string; value: number; delta: number; format?: 'number' | 'currency' | 'percent' | 'days' }) => {
  let displayValue = (value || 0).toString();
  if (format === 'currency') displayValue = formatAmount(value, 'USD') || '$0';
  if (format === 'percent') displayValue = `${(value || 0).toFixed(1)}%`;
  if (format === 'days') displayValue = `${Math.round(value || 0)}d`;
  
  const isPositive = delta > 0;
  const isNegative = delta < 0;
  
  return (
    <Card className="p-4 hover:shadow-md transition-shadow cursor-pointer">
      <Text color="muted" size="sm" className="mb-2">{title}</Text>
      <div className="flex items-end justify-between">
        <Text weight="medium" size="xl">{displayValue}</Text>
        <div className={`flex items-center text-xs font-medium ${isPositive ? 'text-success' : isNegative ? 'text-destructive' : 'text-muted-foreground'}`}>
          {isPositive ? <ArrowUpRight className="w-3 h-3 mr-1" /> : isNegative ? <ArrowDownRight className="w-3 h-3 mr-1" /> : <Minus className="w-3 h-3 mr-1" />}
          {Math.abs(delta).toFixed(1)}%
        </div>
      </div>
    </Card>
  );
};

export const DashboardKpiRow: React.FC<DashboardKpiRowProps> = ({ data, isLoading, isError }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="p-4 h-24 flex items-center justify-center">
            <Spinner />
          </Card>
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <Card className="w-full p-4 mb-6 flex flex-col items-center justify-center text-destructive h-24 border-destructive/50">
        <AlertCircle className="w-6 h-6 mb-2" />
        <Text size="sm">Failed to load KPIs. Please try again.</Text>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
      <KpiCard title="Open Deals" value={data.openDeals.value} delta={data.openDeals.delta} />
      <KpiCard title="Pipeline Value" value={data.pipelineValue.value} delta={data.pipelineValue.delta} format="currency" />
      <KpiCard title="Won Revenue" value={data.wonRevenue.value} delta={data.wonRevenue.delta} format="currency" />
      <KpiCard title="Win Rate" value={data.winRate.value} delta={data.winRate.delta} format="percent" />
      <KpiCard title="Avg Deal Size" value={data.averageDealSize.value} delta={data.averageDealSize.delta} format="currency" />
      <KpiCard title="Avg Sales Cycle" value={data.averageSalesCycleDays.value} delta={data.averageSalesCycleDays.delta} format="days" />
    </div>
  );
};
