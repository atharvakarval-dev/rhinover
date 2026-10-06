import React from 'react';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/common/text';
import { Spinner } from '@/components/ui/spinner';
import { formatAmount } from '@/utils/currency';
import { ArrowUpRight, ArrowDownRight, Minus, AlertCircle, TrendingUp } from 'lucide-react';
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
    <Card className="p-5 hover:shadow-lg transition-all duration-300 border-border/40 relative overflow-hidden group cursor-default">
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity duration-300">
        <TrendingUp className="w-16 h-16 transform translate-x-4 -translate-y-4" />
      </div>
      <div className="relative z-10">
        <Text color="muted" size="xs" className="font-semibold tracking-wider uppercase mb-3 text-muted-foreground/80">{title}</Text>
        <div className="flex items-end justify-between">
          <Text className="text-3xl font-bold tracking-tight text-foreground">{displayValue}</Text>
          <div className={`flex items-center text-[11px] font-bold px-2 py-1 rounded-md ${isPositive ? 'bg-success/15 text-success' : isNegative ? 'bg-destructive/15 text-destructive' : 'bg-muted text-muted-foreground'}`}>
            {isPositive ? <ArrowUpRight className="w-3 h-3 mr-0.5 stroke-[3]" /> : isNegative ? <ArrowDownRight className="w-3 h-3 mr-0.5 stroke-[3]" /> : <Minus className="w-3 h-3 mr-0.5 stroke-[3]" />}
            {Math.abs(delta).toFixed(1)}%
          </div>
        </div>
      </div>
    </Card>
  );
};

export const DashboardKpiRow: React.FC<DashboardKpiRowProps> = ({ data, isLoading, isError }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5 mb-8">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="p-0 h-28 flex items-center justify-center border-border/30 bg-muted/10 animate-pulse">
            <Spinner />
          </Card>
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <Card className="w-full p-6 mb-8 flex flex-col items-center justify-center text-destructive h-28 border-destructive/20 bg-destructive/5">
        <AlertCircle className="w-6 h-6 mb-2" />
        <Text size="sm" weight="medium">Failed to load KPIs. Please try again.</Text>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5 mb-8">
      <KpiCard title="Open Deals" value={data.openDeals.value} delta={data.openDeals.delta} />
      <KpiCard title="Pipeline Value" value={data.pipelineValue.value} delta={data.pipelineValue.delta} format="currency" />
      <KpiCard title="Won Revenue" value={data.wonRevenue.value} delta={data.wonRevenue.delta} format="currency" />
      <KpiCard title="Win Rate" value={data.winRate.value} delta={data.winRate.delta} format="percent" />
      <KpiCard title="Avg Deal Size" value={data.averageDealSize.value} delta={data.averageDealSize.delta} format="currency" />
      <KpiCard title="Avg Sales Cycle" value={data.averageSalesCycleDays.value} delta={data.averageSalesCycleDays.delta} format="days" />
    </div>
  );
};
