import { useCurrencySettingsQuery } from "@/hooks/http-api/currency/useCurrencySettingsApi";
import React from 'react';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/common/text';
import { Spinner } from '@/components/ui/spinner';
import { AlertCircle, Medal, Briefcase, CheckCircle, Building, Phone, Trophy, TrendingUp } from 'lucide-react';
import { DashboardInsightsResponseType } from '@/services/dashboard/idashboard-service';
import { formatAmount } from '@/utils/currency';

interface DashboardInsightsRowProps {
  data?: DashboardInsightsResponseType;
  isLoading: boolean;
  isError: boolean;
}

export const DashboardInsightsRow: React.FC<DashboardInsightsRowProps> = ({ data, isLoading, isError }) => {
  const reportingCurrency = useCurrencySettingsQuery().data?.reportingCurrency ?? "USD";
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
      {/* Team Leaderboard */}
      <Card className="p-0 flex flex-col min-h-[400px] rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none overflow-hidden">
        <div className="flex justify-between items-center px-5 py-4 border-b border-charcoal-100 bg-charcoal-mist/40">
          <div className="flex items-center gap-2">
            <Trophy className="size-4 text-spruce-700" />
            <span className="font-[475] text-sm text-spruce-900">Sales Representative Leaderboard</span>
          </div>
          <span className="text-[11px] font-[475] text-spruce-mist uppercase tracking-wider">
            Ranked by Won Revenue
          </span>
        </div>
        <div className="flex-1 p-5 bg-pure-white">
          {isLoading ? (
            <div className="w-full h-full flex items-center justify-center"><Spinner /></div>
          ) : isError || !data ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-zest-700 text-xs">
              <AlertCircle className="size-5 mb-2" />
              <Text size="sm" className="font-[475]">Unable to load sales leaderboard.</Text>
            </div>
          ) : data.leaderboard.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center">
              <Text color="muted" className="font-[475]">No closed deals recorded in active timeframe.</Text>
            </div>
          ) : (
            <div className="space-y-3">
              {data.leaderboard.map((user, idx) => (
                <div
                  key={user.userId}
                  className="flex items-center justify-between p-3 rounded-[2px] border border-charcoal-100 bg-pure-white hover:border-spruce-700/30 transition-all group"
                >
                  <div className="flex items-center space-x-3.5 min-w-0 pr-3">
                    <div
                      className={`size-7 rounded-[2px] flex items-center justify-center text-xs font-semibold shrink-0 ${
                        idx === 0
                          ? 'bg-[#eafde8] text-[#032125] border border-[#abffae]'
                          : idx === 1
                          ? 'bg-[#e2f4ff] text-[#123a88] border border-[#e2f4ff]'
                          : idx === 2
                          ? 'bg-[#fdf0e9] text-[#863d1c] border border-[#fdf0e9]'
                          : 'bg-charcoal-mist text-spruce-mist border border-charcoal-100'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="block text-sm font-[475] text-spruce-900 group-hover:text-spruce-700 truncate">
                          {user.firstName} {user.lastName}
                        </span>
                        {user.winRate > 0 && (
                          <span className="inline-flex text-[10px] font-medium px-1.5 py-0.2 rounded-full bg-[#eafde8] text-[#032125] border border-[#abffae]/60">
                            {user.winRate}% win
                          </span>
                        )}
                      </div>
                      <div className="flex items-center text-[11px] text-spruce-mist space-x-3 mt-1 font-[475] truncate">
                        <span className="flex items-center"><Briefcase className="size-3 mr-1" />{user.wonDeals} won</span>
                        <span className="flex items-center"><Phone className="size-3 mr-1" />{user.callsLogged || 0} calls</span>
                        <span className="flex items-center"><CheckCircle className="size-3 mr-1" />{user.tasksCompleted} tasks</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="block text-sm font-[500] text-spruce-900">
                      {formatAmount(user.wonRevenue, reportingCurrency)}
                    </span>
                    {user.openPipelineValue > 0 && (
                      <span className="text-[11px] text-spruce-mist font-[475]">
                        {formatAmount(user.openPipelineValue, reportingCurrency)} pipe
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Top Companies by Pipeline */}
      <Card className="p-0 flex flex-col min-h-[400px] rounded-[2px] border border-charcoal-100 bg-pure-white shadow-none overflow-hidden">
        <div className="flex justify-between items-center px-5 py-4 border-b border-charcoal-100 bg-charcoal-mist/40">
          <div className="flex items-center gap-2">
            <Building className="size-4 text-spruce-700" />
            <span className="font-[475] text-sm text-spruce-900">Key Accounts by Pipeline Volume</span>
          </div>
          <span className="text-[11px] font-[475] text-spruce-mist uppercase tracking-wider">
            Active Accounts
          </span>
        </div>
        <div className="flex-1 p-5 bg-pure-white">
          {isLoading ? (
            <div className="w-full h-full flex items-center justify-center"><Spinner /></div>
          ) : isError || !data ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-zest-700 text-xs">
              <AlertCircle className="size-5 mb-2" />
              <Text size="sm" className="font-[475]">Unable to load accounts overview.</Text>
            </div>
          ) : data.topCompanies.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center">
              <Text color="muted" className="font-[475]">No open pipeline deals associated with accounts.</Text>
            </div>
          ) : (
            <div className="space-y-3">
              {data.topCompanies.map((company) => (
                <div
                  key={company.companyId}
                  className="flex justify-between items-center p-3 rounded-[2px] border border-charcoal-100 bg-pure-white hover:border-spruce-700/30 transition-colors"
                >
                  <div className="min-w-0 flex-1 pr-3">
                    <span className="block text-sm font-[475] text-spruce-900 truncate">
                      {company.companyName}
                    </span>
                    <span className="text-[11px] text-spruce-mist font-[475]">
                      Account #{company.companyId}
                    </span>
                  </div>
                  <span className="text-sm font-[500] text-spruce-900">
                    {formatAmount(company.openPipelineValue, reportingCurrency)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
