import { useCurrencySettingsQuery } from "@/hooks/http-api/currency/useCurrencySettingsApi";
import React from 'react';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/common/text';
import { Spinner } from '@/components/ui/spinner';
import { AlertCircle, PieChart as PieIcon, Globe2, Share2 } from 'lucide-react';
import {
  DashboardLostReasonsResponseType,
  DashboardSourcesResponseType,
  DashboardTerritoriesResponseType,
} from '@/services/dashboard/idashboard-service';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { formatAmount } from '@/utils/currency';

interface DashboardWinLossCardProps {
  lostReasonsData?: DashboardLostReasonsResponseType;
  lostReasonsLoading: boolean;
  lostReasonsError: boolean;
  sourcesData?: DashboardSourcesResponseType;
  sourcesLoading: boolean;
  sourcesError: boolean;
  territoriesData?: DashboardTerritoriesResponseType;
  territoriesLoading: boolean;
  territoriesError: boolean;
}

const piePalette = [
  '#0b363b',
  '#863d1c',
  '#123a88',
  '#0a6de6',
  '#437278',
  '#354d51',
  '#d97706',
  '#64748b',
];

const CustomPieTooltip = ({ active, payload }: any) => {
  const reportingCurrency = useCurrencySettingsQuery().data?.reportingCurrency ?? "USD";
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-pure-white border border-charcoal-100 p-2.5 rounded-[2px] shadow-sm text-xs">
        <p className="font-[500] text-spruce-900">{data.name}</p>
        <p className="text-spruce-mist mt-1">
          Deals: <span className="font-[500] text-spruce-900">{data.dealCount || data.count || data.value}</span>
        </p>
        {data.totalValue > 0 && (
          <p className="text-spruce-mist">
            Value: <span className="font-[500] text-spruce-900">{formatAmount(data.totalValue, reportingCurrency)}</span>
          </p>
        )}
        <p className="text-spruce-mist">
          Share: <span className="font-[500] text-spruce-900">{data.percentage}%</span>
        </p>
      </div>
    );
  }
  return null;
};

export const DashboardWinLossCard: React.FC<DashboardWinLossCardProps> = ({
  lostReasonsData,
  lostReasonsLoading,
  lostReasonsError,
  sourcesData,
  sourcesLoading,
  sourcesError,
  territoriesData,
  territoriesLoading,
  territoriesError,
}) => {
  const reportingCurrency = useCurrencySettingsQuery().data?.reportingCurrency ?? "USD";
  const lostPieData = (lostReasonsData?.reasons || []).map(r => ({
    name: r.reason,
    value: r.dealCount,
    totalValue: r.totalValue,
    percentage: r.percentage,
  }));

  const sourcesPieData = (sourcesData?.leadSources || []).map(s => ({
    name: s.source,
    value: s.count,
    totalValue: 0,
    percentage: s.percentage,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-8">
      {/* 1. Lost Reasons Analysis */}
      <Card className="p-0 flex flex-col min-h-[440px] rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none overflow-hidden">
        <div className="flex justify-between items-center px-4 py-3.5 border-b border-charcoal-100 bg-charcoal-mist/40">
          <div className="flex items-center gap-2">
            <PieIcon className="size-4 text-spruce-mist" />
            <span className="font-[475] text-sm text-spruce-900">Lost Deal Reasons</span>
          </div>
          {lostReasonsData && (
            <span className="text-[11px] font-[475] text-zest-700 bg-zest-blush px-2 py-0.5 rounded-full border border-zest-700/20">
              {lostReasonsData.totalLostDeals} Lost
            </span>
          )}
        </div>

        <div className="flex-1 p-4 bg-pure-white flex flex-col">
          {lostReasonsLoading ? (
            <div className="w-full h-full flex items-center justify-center"><Spinner /></div>
          ) : lostReasonsError || !lostReasonsData ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-zest-700">
              <AlertCircle className="size-5 mb-1.5" />
              <Text size="sm" className="font-[475]">Unable to load lost reasons.</Text>
            </div>
          ) : lostReasonsData.reasons.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center">
              <Text color="muted" className="font-[475]">No lost deals recorded in period.</Text>
            </div>
          ) : (
            <>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip content={<CustomPieTooltip />} />
                    <Pie
                      data={lostPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {lostPieData.map((_, index) => (
                        <Cell key={`lost-cell-${index}`} fill={piePalette[index % piePalette.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 mt-auto overflow-y-auto max-h-[160px] pr-1">
                {lostReasonsData.reasons.map((item, idx) => (
                  <div key={item.reason} className="flex justify-between items-center text-xs p-1.5 rounded-[2px] bg-charcoal-mist/40 border border-charcoal-100">
                    <div className="flex items-center gap-1.5 truncate pr-2">
                      <span className="size-2 rounded-full shrink-0" style={{ backgroundColor: piePalette[idx % piePalette.length] }} />
                      <span className="font-[475] text-spruce-900 truncate">{item.reason}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-[500] text-spruce-900">{item.dealCount} ({item.percentage}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </Card>

      {/* 2. Leads by Acquisition Source */}
      <Card className="p-0 flex flex-col min-h-[440px] rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none overflow-hidden">
        <div className="flex justify-between items-center px-4 py-3.5 border-b border-charcoal-100 bg-charcoal-mist/40">
          <div className="flex items-center gap-2">
            <Share2 className="size-4 text-spruce-mist" />
            <span className="font-[475] text-sm text-spruce-900">Leads by Channel</span>
          </div>
          <span className="text-[11px] font-[475] text-spruce-mist uppercase tracking-wider">
            Acquisition
          </span>
        </div>

        <div className="flex-1 p-4 bg-pure-white flex flex-col">
          {sourcesLoading ? (
            <div className="w-full h-full flex items-center justify-center"><Spinner /></div>
          ) : sourcesError || !sourcesData ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-zest-700">
              <AlertCircle className="size-5 mb-1.5" />
              <Text size="sm" className="font-[475]">Unable to load lead sources.</Text>
            </div>
          ) : sourcesData.leadSources.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center">
              <Text color="muted" className="font-[475]">No lead sources tracked in scope.</Text>
            </div>
          ) : (
            <>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Tooltip content={<CustomPieTooltip />} />
                    <Pie
                      data={sourcesPieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {sourcesPieData.map((_, index) => (
                        <Cell key={`src-cell-${index}`} fill={piePalette[index % piePalette.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2 mt-auto overflow-y-auto max-h-[160px] pr-1">
                {sourcesData.leadSources.map((item, idx) => (
                  <div key={item.source} className="flex justify-between items-center text-xs p-1.5 rounded-[2px] bg-charcoal-mist/40 border border-charcoal-100">
                    <div className="flex items-center gap-1.5 truncate pr-2">
                      <span className="size-2 rounded-full shrink-0" style={{ backgroundColor: piePalette[idx % piePalette.length] }} />
                      <span className="font-[475] text-spruce-900 truncate">{item.source}</span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-[500] text-spruce-900">{item.count} leads ({item.percentage}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </Card>

      {/* 3. Deals by Territory */}
      <Card className="p-0 flex flex-col min-h-[440px] rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none overflow-hidden">
        <div className="flex justify-between items-center px-4 py-3.5 border-b border-charcoal-100 bg-charcoal-mist/40">
          <div className="flex items-center gap-2">
            <Globe2 className="size-4 text-spruce-mist" />
            <span className="font-[475] text-sm text-spruce-900">Deals by Territory</span>
          </div>
          <span className="text-[11px] font-[475] text-spruce-mist uppercase tracking-wider">
            Geography
          </span>
        </div>

        <div className="flex-1 p-4 bg-pure-white flex flex-col">
          {territoriesLoading ? (
            <div className="w-full h-full flex items-center justify-center"><Spinner /></div>
          ) : territoriesError || !territoriesData ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-zest-700">
              <AlertCircle className="size-5 mb-1.5" />
              <Text size="sm" className="font-[475]">Unable to load territory analytics.</Text>
            </div>
          ) : territoriesData.territories.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center">
              <Text color="muted" className="font-[475]">No geographic territory records found.</Text>
            </div>
          ) : (
            <div className="space-y-3.5 my-auto">
              {territoriesData.territories.map((t, idx) => (
                <div key={t.territory} className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-[475] text-spruce-900">{t.territory}</span>
                    <span className="font-[500] text-spruce-900">
                      {t.dealCount} deals • {formatAmount(t.totalValue, reportingCurrency)}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-charcoal-mist rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(8, t.percentage)}%`,
                        backgroundColor: piePalette[idx % piePalette.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
