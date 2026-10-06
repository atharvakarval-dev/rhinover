import React from 'react';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/common/text';
import { Spinner } from '@/components/ui/spinner';
import { AlertCircle } from 'lucide-react';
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
  LabelList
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

const CustomFunnelTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-card border p-2 rounded-md shadow-sm">
        <p className="font-medium text-sm">{data.stageName}</p>
        <p className="text-xs text-muted-foreground">Count: {data.dealCount}</p>
        <p className="text-xs text-muted-foreground">Value: {formatAmount(data.totalValue, 'USD')}</p>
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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
      <Card className="p-4 h-[400px] flex flex-col">
        <Text weight="medium" className="mb-4">Pipeline Funnel</Text>
        {funnelLoading ? (
          <div className="flex-1 flex items-center justify-center"><Spinner /></div>
        ) : funnelError || !funnelData ? (
          <div className="flex-1 flex flex-col items-center justify-center text-destructive">
            <AlertCircle className="w-6 h-6 mb-2" />
            <Text size="sm">Failed to load funnel.</Text>
          </div>
        ) : funnelData.stages.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <Text color="muted">No pipeline data available.</Text>
          </div>
        ) : (
          <div className="flex-1 w-full h-full">
            <ResponsiveContainer width="100%" height="100%">
              <FunnelChart>
                <Tooltip content={<CustomFunnelTooltip />} />
                <Funnel
                  dataKey="dealCount"
                  data={funnelData.stages}
                  isAnimationActive
                  fill="#009688"
                >
                  <LabelList position="right" fill="#888" stroke="none" dataKey="stageName" />
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <Card className="p-4 h-[400px] flex flex-col">
        <Text weight="medium" className="mb-4">Won vs Lost Over Time</Text>
        {trendsLoading ? (
          <div className="flex-1 flex items-center justify-center"><Spinner /></div>
        ) : trendsError || !trendsData ? (
          <div className="flex-1 flex flex-col items-center justify-center text-destructive">
            <AlertCircle className="w-6 h-6 mb-2" />
            <Text size="sm">Failed to load trends.</Text>
          </div>
        ) : trendsData.trends.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <Text color="muted">No trend data available.</Text>
          </div>
        ) : (
          <div className="flex-1 w-full h-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendsData.trends} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.3} />
                <XAxis dataKey="dateLabel" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend iconType="circle" />
                <Bar dataKey="wonDeals" name="Won" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} />
                <Bar dataKey="lostDeals" name="Lost" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  );
};
