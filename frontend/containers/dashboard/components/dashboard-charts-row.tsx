import React from 'react';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/common/text';
import { Spinner } from '@/components/ui/spinner';
import { AlertCircle, BarChart3, Filter } from 'lucide-react';
import { DashboardFunnelResponseType, DashboardTrendsResponseType } from '@/services/dashboard/idashboard-service';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  FunnelChart,
  Funnel,
  LabelList,
  Cell
} from 'recharts';
import { formatAmount } from '@/utils/currency';

interface DashboardChartsRowProps {
  funnelData?: DashboardFunnelResponseType;
  funnelLoading: boolean;
  funnelError: boolean;
  trendsData?: DashboardTrendsResponseType;
  trendsLoading: boolean;
  trendsError: boolean;
}

const funnelColors = ['#032125', '#0b363b', '#437278', '#123a88', '#0a6de6'];

const CustomFunnelTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-pure-white border border-charcoal-100 p-3 rounded-[2px] shadow-none">
        <p className="font-[475] text-sm text-spruce-900">{data.stageName}</p>
        <p className="text-xs text-spruce-mist mt-1">Deals: <span className="text-spruce-900 font-medium">{data.dealCount}</span></p>
        <p className="text-xs text-spruce-mist">Pipeline: <span className="text-spruce-900 font-medium">{formatAmount(data.totalValue, 'USD')}</span></p>
      </div>
    );
  }
  return null;
};

export const DashboardChartsRow: React.FC<DashboardChartsRowProps> = ({
  funnelData, funnelLoading, funnelError,
  trendsData, trendsLoading, trendsError
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
      {/* Pipeline Funnel */}
      <Card className="p-0 flex flex-col h-[420px] rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none overflow-hidden">
        <div className="flex justify-between items-center px-5 py-4 border-b border-charcoal-100 bg-charcoal-mist/40">
          <div className="flex items-center gap-2">
            <Filter className="size-4 text-spruce-mist" />
            <span className="font-[475] text-sm text-spruce-900">Pipeline Stage Funnel</span>
          </div>
          <span className="text-[11px] font-[475] text-spruce-mist uppercase tracking-wider">
            Conversion stages
          </span>
        </div>
        <div className="flex-1 p-5 bg-pure-white">
          {funnelLoading ? (
            <div className="w-full h-full flex items-center justify-center"><Spinner /></div>
          ) : funnelError || !funnelData ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-zest-700">
              <AlertCircle className="size-5 mb-2" />
              <Text size="sm" className="font-[475]">Unable to render pipeline funnel.</Text>
            </div>
          ) : funnelData.stages.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center">
              <Text color="muted" className="font-[475]">No active stage deals in selected scope.</Text>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <FunnelChart>
                <Tooltip content={<CustomFunnelTooltip />} />
                <Funnel
                  dataKey="dealCount"
                  data={funnelData.stages}
                  isAnimationActive
                >
                  {funnelData.stages.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={funnelColors[index % funnelColors.length]} />
                  ))}
                  <LabelList position="right" fill="#354d51" stroke="none" dataKey="stageName" style={{ fontSize: '11px', fontFamily: 'inherit' }} />
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      {/* Won vs Lost Trends */}
      <Card className="p-0 flex flex-col h-[420px] rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none overflow-hidden">
        <div className="flex justify-between items-center px-5 py-4 border-b border-charcoal-100 bg-charcoal-mist/40">
          <div className="flex items-center gap-2">
            <BarChart3 className="size-4 text-spruce-mist" />
            <span className="font-[475] text-sm text-spruce-900">Outcome Distribution Over Time</span>
          </div>
          <div className="flex items-center gap-4 text-xs font-[475]">
            <span className="inline-flex items-center gap-1.5 text-spruce-900">
              <span className="size-2 rounded-[2px] bg-[#0b363b]" /> Won
            </span>
            <span className="inline-flex items-center gap-1.5 text-zest-700">
              <span className="size-2 rounded-[2px] bg-[#863d1c]" /> Lost
            </span>
          </div>
        </div>
        <div className="flex-1 p-5 bg-pure-white">
          {trendsLoading ? (
            <div className="w-full h-full flex items-center justify-center"><Spinner /></div>
          ) : trendsError || !trendsData ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-zest-700">
              <AlertCircle className="size-5 mb-2" />
              <Text size="sm" className="font-[475]">Unable to render historical trends.</Text>
            </div>
          ) : trendsData.trends.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center">
              <Text color="muted" className="font-[475]">No historical trend data available.</Text>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendsData.trends} margin={{ top: 20, right: 30, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="2 2" stroke="#ebebeb" vertical={false} />
                <XAxis dataKey="dateLabel" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#354d51' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#354d51' }} dx={-10} />
                <Tooltip
                  cursor={{ fill: '#fafafa' }}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #ebebeb',
                    borderRadius: '2px',
                    boxShadow: 'none',
                    fontSize: '12px',
                    color: '#032125',
                  }}
                />
                <Bar dataKey="wonDeals" name="Won" stackId="a" fill="#0b363b" radius={[0, 0, 0, 0]} />
                <Bar dataKey="lostDeals" name="Lost" stackId="a" fill="#863d1c" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>
    </div>
  );
};
