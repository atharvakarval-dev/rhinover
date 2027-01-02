import { useCurrencySettingsQuery } from "@/hooks/http-api/currency/useCurrencySettingsApi";
import React from 'react';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/common/text';
import { Spinner } from '@/components/ui/spinner';
import { AlertCircle, TrendingUp, DollarSign, Calendar, Target } from 'lucide-react';
import { DashboardForecastResponseType } from '@/services/dashboard/idashboard-service';
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { formatAmount } from '@/utils/currency';

interface DashboardForecastCardProps {
  data?: DashboardForecastResponseType;
  isLoading: boolean;
  isError: boolean;
}

const CustomForecastTooltip = ({ active, payload, label }: any) => {
  const reportingCurrency = useCurrencySettingsQuery().data?.reportingCurrency ?? "USD";
  if (active && payload && payload.length) {
    return (
      <div className="bg-pure-white border border-charcoal-100 p-3 rounded-[2px] shadow-sm text-xs">
        <p className="font-[500] text-spruce-900 mb-1.5 border-b border-charcoal-100 pb-1">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={`item-${index}`} className="flex items-center justify-between gap-4 py-0.5">
            <span className="flex items-center gap-1.5 text-spruce-mist">
              <span className="size-2 rounded-[2px]" style={{ backgroundColor: entry.color }} />
              {entry.name}:
            </span>
            <span className="font-[500] text-spruce-900">
              {formatAmount(entry.value, reportingCurrency)}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export const DashboardForecastCard: React.FC<DashboardForecastCardProps> = ({
  data,
  isLoading,
  isError,
}) => {
  const reportingCurrency = useCurrencySettingsQuery().data?.reportingCurrency ?? "USD";
  return (
    <Card className="p-0 flex flex-col rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none overflow-hidden mb-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-5 py-4 border-b border-charcoal-100 bg-charcoal-mist/40 gap-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="size-4 text-spruce-mist" />
          <div>
            <span className="font-[475] text-sm text-spruce-900">Revenue Forecast & Monthly Run Rate</span>
            <p className="text-[11px] text-spruce-mist font-[475]">Projected vs actual closed revenue based on deal probability</p>
          </div>
        </div>

        {data && (
          <div className="flex items-center gap-4 text-xs font-[475]">
            <div className="flex items-center gap-1.5 text-spruce-900">
              <span className="size-2 rounded-[2px] bg-[#0b363b]" /> Actual Won
            </div>
            <div className="flex items-center gap-1.5 text-[#123a88]">
              <span className="size-2 rounded-[2px] bg-[#123a88]" /> Projected Forecast
            </div>
            <div className="flex items-center gap-1.5 text-[#863d1c]">
              <span className="size-2 rounded-[2px] bg-[#863d1c]" /> Open Pipeline
            </div>
          </div>
        )}
      </div>

      {/* Mini Stats Banner */}
      {data && (
        <div className="grid grid-cols-2 md:grid-cols-4 border-b border-charcoal-100 bg-pure-white">
          <div className="p-4 border-r border-charcoal-100 last:border-r-0">
            <span className="text-[11px] font-[475] uppercase tracking-wider text-spruce-mist block mb-1">Total Forecasted</span>
            <span className="text-xl font-[475] text-[#123a88]">{formatAmount(data.totalForecasted, reportingCurrency)}</span>
          </div>
          <div className="p-4 border-r border-charcoal-100 last:border-r-0">
            <span className="text-[11px] font-[475] uppercase tracking-wider text-spruce-mist block mb-1">Actual Booked</span>
            <span className="text-xl font-[475] text-[#0b363b]">{formatAmount(data.totalActual, reportingCurrency)}</span>
          </div>
          <div className="p-4 border-r border-charcoal-100 last:border-r-0">
            <span className="text-[11px] font-[475] uppercase tracking-wider text-spruce-mist block mb-1">Open Pipeline</span>
            <span className="text-xl font-[475] text-[#863d1c]">{formatAmount(data.totalPipeline, reportingCurrency)}</span>
          </div>
          <div className="p-4">
            <span className="text-[11px] font-[475] uppercase tracking-wider text-spruce-mist block mb-1">Monthly Run Rate</span>
            <span className="text-xl font-[475] text-spruce-900">{formatAmount(data.monthlyRunRate, reportingCurrency)}</span>
          </div>
        </div>
      )}

      <div className="p-5 h-[380px] bg-pure-white">
        {isLoading ? (
          <div className="w-full h-full flex items-center justify-center"><Spinner /></div>
        ) : isError || !data ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-zest-700">
            <AlertCircle className="size-5 mb-2" />
            <Text size="sm" className="font-[475]">Unable to render revenue forecast telemetry.</Text>
          </div>
        ) : data.forecast.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center">
            <Text color="muted" className="font-[475]">No forecasted revenue records found in active scope.</Text>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data.forecast} margin={{ top: 20, right: 30, left: 15, bottom: 5 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#ebebeb" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#354d51' }} dy={10} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#354d51' }}
                tickFormatter={(val) => `${reportingCurrency} ${(val / 1000).toFixed(0)}k`}
                dx={-10}
              />
              <Tooltip content={<CustomForecastTooltip />} />
              <Bar dataKey="actual" name="Actual Won" fill="#0b363b" radius={[2, 2, 0, 0]} maxBarSize={36} />
              <Bar dataKey="pipeline" name="Open Pipeline" fill="#863d1c" opacity={0.65} radius={[2, 2, 0, 0]} maxBarSize={36} />
              <Line
                type="monotone"
                dataKey="forecasted"
                name="Projected Forecast"
                stroke="#123a88"
                strokeWidth={2.5}
                dot={{ r: 4, fill: '#123a88', strokeWidth: 1, stroke: '#ffffff' }}
                activeDot={{ r: 6 }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
};
