import { useCurrencySettingsQuery } from "@/hooks/http-api/currency/useCurrencySettingsApi";
import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/common/text';
import { Spinner } from '@/components/ui/spinner';
import { AlertCircle, BarChart3, TrendingUp, Layers } from 'lucide-react';
import { DashboardTrendsResponseType } from '@/services/dashboard/idashboard-service';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Line,
  ComposedChart,
} from 'recharts';
import { formatAmount } from '@/utils/currency';

interface DashboardChartsRowProps {
  trendsData?: DashboardTrendsResponseType;
  trendsLoading: boolean;
  trendsError: boolean;
}

const CustomTrendsTooltip = ({ active, payload, label }: any) => {
  const reportingCurrency = useCurrencySettingsQuery().data?.reportingCurrency ?? "USD";
  if (active && payload && payload.length) {
    return (
      <div className="bg-pure-white border border-charcoal-100 p-3 rounded-[2px] shadow-sm text-xs">
        <p className="font-[500] text-spruce-900 mb-1.5 border-b border-charcoal-100 pb-1">{label}</p>
        {payload.map((entry: any, index: number) => (
          <div key={`trend-item-${index}`} className="flex items-center justify-between gap-4 py-0.5">
            <span className="flex items-center gap-1.5 text-spruce-mist">
              <span className="size-2 rounded-[2px]" style={{ backgroundColor: entry.color }} />
              {entry.name}:
            </span>
            <span className="font-[500] text-spruce-900">
              {entry.name === 'Won Revenue' ? formatAmount(entry.value, reportingCurrency) : entry.value}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export const DashboardChartsRow: React.FC<DashboardChartsRowProps> = ({
  trendsData,
  trendsLoading,
  trendsError,
}) => {
  const reportingCurrency = useCurrencySettingsQuery().data?.reportingCurrency ?? "USD";
  const [metricView, setMetricView] = useState<'volume' | 'revenue'>('volume');

  return (
    <Card className="p-0 flex flex-col min-h-[420px] rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none overflow-hidden mb-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-5 py-4 border-b border-charcoal-100 bg-charcoal-mist/40 gap-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="size-4 text-spruce-mist" />
          <div>
            <span className="font-[475] text-sm text-spruce-900">Sales Velocity & Performance Timeline</span>
            <p className="text-[11px] text-spruce-mist font-[475]">Daily tracking of new leads, created deals, won vs lost outcomes</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center bg-pure-white p-0.5 rounded-[2px] border border-charcoal-100 text-xs">
            <button
              onClick={() => setMetricView('volume')}
              className={`px-2.5 py-1 rounded-[2px] font-[475] transition-colors cursor-pointer ${
                metricView === 'volume' ? 'bg-[#0b363b] text-pure-white' : 'text-spruce-mist hover:text-spruce-900'
              }`}
            >
              Deal & Lead Volume
            </button>
            <button
              onClick={() => setMetricView('revenue')}
              className={`px-2.5 py-1 rounded-[2px] font-[475] transition-colors cursor-pointer ${
                metricView === 'revenue' ? 'bg-[#0b363b] text-pure-white' : 'text-spruce-mist hover:text-spruce-900'
              }`}
            >
              Won Revenue
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-3 text-xs font-[475]">
            <span className="inline-flex items-center gap-1.5 text-spruce-900">
              <span className="size-2 rounded-[2px] bg-[#0b363b]" /> Won Deals
            </span>
            <span className="inline-flex items-center gap-1.5 text-zest-700">
              <span className="size-2 rounded-[2px] bg-[#863d1c]" /> Lost Deals
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#123a88]">
              <span className="size-2 rounded-[2px] bg-[#123a88]" /> Leads
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 p-5 bg-pure-white h-[360px]">
        {trendsLoading ? (
          <div className="w-full h-full flex items-center justify-center"><Spinner /></div>
        ) : trendsError || !trendsData ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-zest-700">
            <AlertCircle className="size-5 mb-2" />
            <Text size="sm" className="font-[475]">Unable to render historical trends.</Text>
          </div>
        ) : trendsData.trends.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center">
            <Text color="muted" className="font-[475]">No historical trend data available in scope.</Text>
          </div>
        ) : metricView === 'volume' ? (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={trendsData.trends} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#ebebeb" vertical={false} />
              <XAxis dataKey="dateLabel" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#354d51' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#354d51' }} dx={-10} />
              <Tooltip content={<CustomTrendsTooltip />} />
              <Bar dataKey="wonDeals" name="Won Deals" stackId="outcomes" fill="#0b363b" radius={[0, 0, 0, 0]} maxBarSize={32} />
              <Bar dataKey="lostDeals" name="Lost Deals" stackId="outcomes" fill="#863d1c" radius={[2, 2, 0, 0]} maxBarSize={32} />
              <Line
                type="monotone"
                dataKey="leads"
                name="New Leads"
                stroke="#123a88"
                strokeWidth={2}
                dot={{ r: 3, fill: '#123a88' }}
              />
              <Line
                type="monotone"
                dataKey="deals"
                name="Created Deals"
                stroke="#437278"
                strokeWidth={2}
                dot={{ r: 3, fill: '#437278' }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={trendsData.trends} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="2 2" stroke="#ebebeb" vertical={false} />
              <XAxis dataKey="dateLabel" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#354d51' }} dy={10} />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 11, fill: '#354d51' }}
                tickFormatter={(v) => `${reportingCurrency} ${(v / 1000).toFixed(0)}k`}
                dx={-10}
              />
              <Tooltip content={<CustomTrendsTooltip />} />
              <Bar dataKey="wonRevenue" name="Won Revenue" fill="#0b363b" radius={[2, 2, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
};
