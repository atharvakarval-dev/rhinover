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

const KpiCard = ({
  title,
  value,
  delta,
  format = 'number',
}: {
  title: string;
  value: number;
  delta: number;
  format?: 'number' | 'currency' | 'percent' | 'days';
}) => {
  let displayValue = (value || 0).toString();
  if (format === 'currency') displayValue = formatAmount(value, 'USD') || '$0';
  if (format === 'percent') displayValue = `${(value || 0).toFixed(1)}%`;
  if (format === 'days') displayValue = `${Math.round(value || 0)}d`;
  
  const isPositive = delta > 0;
  const isNegative = delta < 0;
  
  return (
    <Card className="p-5 rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none hover:shadow-[0_0_0_4px_#abffae] hover:border-spruce-700/40 transition-all duration-200 cursor-default group">
      <div className="flex flex-col justify-between h-full">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-[475] uppercase tracking-wider text-spruce-mist truncate">
            {title}
          </span>
          <div
            className={`inline-flex items-center text-[10px] font-medium px-2 py-0.5 rounded-full ${
              isPositive
                ? 'bg-[#eafde8] text-[#032125] border border-[#abffae]/60'
                : isNegative
                ? 'bg-[#fdf0e9] text-[#863d1c] border border-[#863d1c]/25'
                : 'bg-charcoal-mist text-spruce-mist border border-charcoal-100'
            }`}
          >
            {isPositive ? (
              <ArrowUpRight className="size-2.5 mr-0.5 stroke-[2.5] text-[#41a251]" />
            ) : isNegative ? (
              <ArrowDownRight className="size-2.5 mr-0.5 stroke-[2.5] text-[#863d1c]" />
            ) : (
              <Minus className="size-2.5 mr-0.5 stroke-[2.5]" />
            )}
            {Math.abs(delta).toFixed(1)}%
          </div>
        </div>

        <div className="text-2xl xl:text-3xl font-[475] tracking-tight text-spruce-900 group-hover:text-spruce-700 transition-colors">
          {displayValue}
        </div>
      </div>
    </Card>
  );
};

export const DashboardKpiRow: React.FC<DashboardKpiRowProps> = ({ data, isLoading, isError }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="p-5 h-24 flex items-center justify-center border-charcoal-100 bg-pure-white rounded-[2px] shadow-none">
            <Spinner />
          </Card>
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <Card className="w-full p-6 mb-8 flex flex-col items-center justify-center text-zest-700 h-28 border-charcoal-100 bg-zest-blush/60 rounded-[2px] shadow-none">
        <AlertCircle className="size-5 mb-1.5" />
        <Text size="sm" className="font-[475]">Unable to load performance telemetry. Please retry.</Text>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
      <KpiCard title="Open Deals" value={data.openDeals.value} delta={data.openDeals.delta} />
      <KpiCard title="Pipeline Value" value={data.pipelineValue.value} delta={data.pipelineValue.delta} format="currency" />
      <KpiCard title="Won Revenue" value={data.wonRevenue.value} delta={data.wonRevenue.delta} format="currency" />
      <KpiCard title="Win Rate" value={data.winRate.value} delta={data.winRate.delta} format="percent" />
      <KpiCard title="Avg Deal Size" value={data.averageDealSize.value} delta={data.averageDealSize.delta} format="currency" />
      <KpiCard title="Sales Cycle" value={data.averageSalesCycleDays.value} delta={data.averageSalesCycleDays.delta} format="days" />
    </div>
  );
};
