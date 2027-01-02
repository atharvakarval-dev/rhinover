import { useCurrencySettingsQuery } from "@/hooks/http-api/currency/useCurrencySettingsApi";
import React from 'react';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/common/text';
import { Spinner } from '@/components/ui/spinner';
import { AlertCircle, Filter, Clock, ArrowRight, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { DashboardFunnelResponseType, DashboardVelocityResponseType } from '@/services/dashboard/idashboard-service';
import { formatAmount } from '@/utils/currency';

interface DashboardFunnelVelocityCardProps {
  funnelData?: DashboardFunnelResponseType;
  funnelLoading: boolean;
  funnelError: boolean;
  velocityData?: DashboardVelocityResponseType;
  velocityLoading: boolean;
  velocityError: boolean;
}

const stageColors = [
  '#032125',
  '#0b363b',
  '#123a88',
  '#0a6de6',
  '#437278',
  '#2d5055',
  '#41a251',
];

export const DashboardFunnelVelocityCard: React.FC<DashboardFunnelVelocityCardProps> = ({
  funnelData,
  funnelLoading,
  funnelError,
  velocityData,
  velocityLoading,
  velocityError,
}) => {
  const reportingCurrency = useCurrencySettingsQuery().data?.reportingCurrency ?? "USD";
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
      {/* 1. Full Lead-to-Deal Conversion Funnel */}
      <Card className="p-0 flex flex-col min-h-[460px] rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none overflow-hidden">
        <div className="flex justify-between items-center px-5 py-4 border-b border-charcoal-100 bg-charcoal-mist/40">
          <div className="flex items-center gap-2">
            <Filter className="size-4 text-spruce-mist" />
            <span className="font-[475] text-sm text-spruce-900">Lead-to-Won Conversion Funnel</span>
          </div>
          {funnelData && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-[475] bg-[#eafde8] text-[#032125] border border-[#abffae]/60">
              <CheckCircle2 className="size-3 text-[#41a251]" />
              {funnelData.overallLeadToWonRate}% Overall Win Rate
            </span>
          )}
        </div>

        <div className="flex-1 p-5 bg-pure-white flex flex-col justify-between">
          {funnelLoading ? (
            <div className="w-full h-full flex items-center justify-center"><Spinner /></div>
          ) : funnelError || !funnelData ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-zest-700">
              <AlertCircle className="size-5 mb-2" />
              <Text size="sm" className="font-[475]">Unable to render pipeline funnel.</Text>
            </div>
          ) : funnelData.stages.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center">
              <Text color="muted" className="font-[475]">No funnel conversion data available in scope.</Text>
            </div>
          ) : (
            <div className="space-y-3.5 my-auto">
              {funnelData.stages.map((stage, idx) => {
                const maxCount = Math.max(...funnelData.stages.map(s => s.dealCount), 1);
                const widthPercent = Math.max(12, Math.round((stage.dealCount / maxCount) * 100));
                const color = stageColors[idx % stageColors.length];

                return (
                  <div key={stage.stageId} className="group">
                    <div className="flex justify-between items-center text-xs mb-1.5">
                      <div className="flex items-center gap-2 font-[475] text-spruce-900">
                        <span className="size-2 rounded-full" style={{ backgroundColor: color }} />
                        <span>{stage.stageName}</span>
                        {idx > 0 && (
                          <span className="text-[10px] text-spruce-mist font-normal">
                            ({stage.conversionRate}% from prior)
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        {stage.totalValue > 0 && (
                          <span className="text-xs font-[475] text-spruce-mist">
                            {formatAmount(stage.totalValue, reportingCurrency)}
                          </span>
                        )}
                        <span className="text-xs font-[500] text-spruce-900">
                          {stage.dealCount} {stage.type === 'lead' ? 'leads' : 'deals'}
                        </span>
                      </div>
                    </div>

                    {/* Progress Bar with Conversion Step */}
                    <div className="w-full h-6 bg-charcoal-mist rounded-[2px] overflow-hidden flex items-center">
                      <div
                        className="h-full rounded-[2px] transition-all duration-500 flex items-center justify-end pr-2 text-[10px] text-pure-white font-medium"
                        style={{
                          width: `${widthPercent}%`,
                          backgroundColor: color,
                        }}
                      >
                        {widthPercent > 20 && `${stage.overallConversionRate}%`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>

      {/* 2. Stage Velocity & Bottleneck Analysis */}
      <Card className="p-0 flex flex-col min-h-[460px] rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none overflow-hidden">
        <div className="flex justify-between items-center px-5 py-4 border-b border-charcoal-100 bg-charcoal-mist/40">
          <div className="flex items-center gap-2">
            <Clock className="size-4 text-spruce-mist" />
            <span className="font-[475] text-sm text-spruce-900">Stage Velocity & Pipeline Dwell Time</span>
          </div>
          {velocityData?.longestStageName && velocityData.longestStageName !== 'None' && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-[475] bg-[#fdf0e9] text-[#863d1c] border border-[#863d1c]/25">
              <AlertTriangle className="size-3 text-[#863d1c]" />
              Bottleneck: {velocityData.longestStageName}
            </span>
          )}
        </div>

        <div className="flex-1 p-5 bg-pure-white flex flex-col justify-between">
          {velocityLoading ? (
            <div className="w-full h-full flex items-center justify-center"><Spinner /></div>
          ) : velocityError || !velocityData ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-zest-700">
              <AlertCircle className="size-5 mb-2" />
              <Text size="sm" className="font-[475]">Unable to load stage velocity telemetry.</Text>
            </div>
          ) : velocityData.stages.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center">
              <Text color="muted" className="font-[475]">No stage duration metrics available.</Text>
            </div>
          ) : (
            <div className="space-y-4 my-auto">
              <div className="p-3 bg-charcoal-mist/50 border border-charcoal-100 rounded-[2px] flex items-center justify-between text-xs">
                <span className="text-spruce-mist font-[475]">Overall Sales Cycle (Deal creation to Won):</span>
                <span className="font-[500] text-spruce-900 text-sm">
                  {velocityData.averageSalesCycleDays} days
                </span>
              </div>

              <div className="space-y-3">
                {velocityData.stages.map((stage) => {
                  const isBottleneck = stage.stageName === velocityData.longestStageName;
                  return (
                    <div
                      key={stage.stageId}
                      className={`p-3 rounded-[2px] border transition-all ${
                        isBottleneck
                          ? 'border-[#863d1c]/30 bg-[#fdf0e9]/25'
                          : 'border-charcoal-100 bg-pure-white hover:border-spruce-700/30'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-[475] text-sm text-spruce-900">
                            {stage.stageName}
                          </span>
                          {isBottleneck && (
                            <span className="text-[10px] font-medium text-[#863d1c] bg-[#fdf0e9] border border-[#863d1c]/25 px-1.5 py-0.2 rounded-full">
                              Slowest Phase
                            </span>
                          )}
                        </div>
                        <div className="text-sm font-[500] text-spruce-900">
                          {stage.averageDaysInStage} <span className="text-xs text-spruce-mist font-normal">days avg</span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center text-xs text-spruce-mist font-[475]">
                        <span>{stage.dealCount} active deals</span>
                        <span>{formatAmount(stage.totalValue, reportingCurrency)} in stage</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
