import { useCurrencySettingsQuery } from "@/hooks/http-api/currency/useCurrencySettingsApi";
import React from 'react';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/common/text';
import { Spinner } from '@/components/ui/spinner';
import { formatAmount } from '@/utils/currency';
import { ArrowUpRight, ArrowDownRight, Minus, AlertCircle, Info } from 'lucide-react';
import { DashboardKpiResponseType } from '@/services/dashboard/idashboard-service';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface DashboardKpiRowProps {
  data?: DashboardKpiResponseType;
  isLoading: boolean;
  isError: boolean;
}

const KpiCard = ({
  title,
  value,
  delta,
  tooltip,
  format = 'number',
  negativeIsBetter = false,
}: {
  title: string;
  value: number;
  delta: number;
  tooltip?: string;
  format?: 'number' | 'currency' | 'percent' | 'days';
  negativeIsBetter?: boolean;
}) => {
  const reportingCurrency = useCurrencySettingsQuery().data?.reportingCurrency ?? "USD";
  let displayValue = (value || 0).toString();
  if (format === 'currency') displayValue = formatAmount(value, reportingCurrency) || '0';
  if (format === 'percent') displayValue = `${(value || 0).toFixed(1)}%`;
  if (format === 'days') displayValue = `${(value || 0).toFixed(1)}d`;

  const isGood = negativeIsBetter ? delta < 0 : delta > 0;
  const isBad = negativeIsBetter ? delta > 0 : delta < 0;

  return (
    <Card className="p-4 rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none hover:shadow-[0_0_0_4px_#abffae] hover:border-spruce-700/40 transition-all duration-200 cursor-default group">
      <div className="flex flex-col justify-between h-full">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 truncate pr-1">
            <span className="text-[11px] font-[475] uppercase tracking-wider text-spruce-mist truncate">
              {title}
            </span>
            {tooltip && (
              <TooltipProvider delayDuration={200}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="size-3 text-spruce-mist/70 hover:text-spruce-900 shrink-0 cursor-pointer" />
                  </TooltipTrigger>
                  <TooltipContent className="text-xs bg-spruce-900 text-pure-white border-none rounded-[2px] p-2 max-w-[200px]">
                    {tooltip}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>
          <div
            className={`inline-flex items-center text-[10px] font-medium px-1.5 py-0.5 rounded-full shrink-0 ${
              isGood
                ? 'bg-[#eafde8] text-[#032125] border border-[#abffae]/60'
                : isBad
                ? 'bg-[#fdf0e9] text-[#863d1c] border border-[#863d1c]/25'
                : 'bg-charcoal-mist text-spruce-mist border border-charcoal-100'
            }`}
          >
            {isGood ? (
              <ArrowUpRight className="size-2.5 mr-0.5 stroke-[2.5] text-[#41a251]" />
            ) : isBad ? (
              <ArrowDownRight className="size-2.5 mr-0.5 stroke-[2.5] text-[#863d1c]" />
            ) : (
              <Minus className="size-2.5 mr-0.5 stroke-[2.5]" />
            )}
            {Math.abs(delta || 0).toFixed(1)}%
          </div>
        </div>

        <div className="text-2xl xl:text-[28px] font-[475] tracking-tight text-spruce-900 group-hover:text-spruce-700 transition-colors">
          {displayValue}
        </div>
      </div>
    </Card>
  );
};

export const DashboardKpiRow: React.FC<DashboardKpiRowProps> = ({ data, isLoading, isError }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3.5 mb-8">
        {[...Array(10)].map((_, i) => (
          <Card key={i} className="p-4 h-24 flex items-center justify-center border-charcoal-100 bg-pure-white rounded-[2px] shadow-none">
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
        <Text size="sm" className="font-[475]">Unable to load executive KPI metrics. Please retry.</Text>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 mb-8">
      <KpiCard
        title="Total Leads"
        value={data.totalLeads?.value || 0}
        delta={data.totalLeads?.delta || 0}
        tooltip="Total leads generated in the selected period"
      />
      <KpiCard
        title="Ongoing Deals"
        value={data.openDeals?.value || 0}
        delta={data.openDeals?.delta || 0}
        tooltip="Active deals progressing through pipeline"
      />
      <KpiCard
        title="Won Deals"
        value={data.wonDeals?.value || 0}
        delta={data.wonDeals?.delta || 0}
        tooltip="Deals successfully closed won"
      />
      <KpiCard
        title="Pipeline Value"
        value={data.pipelineValue?.value || 0}
        delta={data.pipelineValue?.delta || 0}
        format="currency"
        tooltip="Total value of active open deals"
      />
      <KpiCard
        title="Won Revenue"
        value={data.wonRevenue?.value || 0}
        delta={data.wonRevenue?.delta || 0}
        format="currency"
        tooltip="Total booked revenue from closed won deals"
      />
      <KpiCard
        title="Win Rate"
        value={data.winRate?.value || 0}
        delta={data.winRate?.delta || 0}
        format="percent"
        tooltip="Percentage of closed deals that were won"
      />
      <KpiCard
        title="Avg Won Deal"
        value={data.averageDealSize?.value || 0}
        delta={data.averageDealSize?.delta || 0}
        format="currency"
        tooltip="Average value of deals won in period"
      />
      <KpiCard
        title="Avg Ongoing Deal"
        value={data.averageOngoingDealValue?.value || 0}
        delta={data.averageOngoingDealValue?.delta || 0}
        format="currency"
        tooltip="Average value of open active pipeline deals"
      />
      <KpiCard
        title="Lead-to-Close"
        value={data.averageTimeToCloseLeadDays?.value || 0}
        delta={data.averageTimeToCloseLeadDays?.delta || 0}
        format="days"
        negativeIsBetter
        tooltip="Average days from lead acquisition to won deal"
      />
      <KpiCard
        title="Sales Cycle"
        value={data.averageSalesCycleDays?.value || 0}
        delta={data.averageSalesCycleDays?.delta || 0}
        format="days"
        negativeIsBetter
        tooltip="Average days from deal creation to closure"
      />
    </div>
  );
};
