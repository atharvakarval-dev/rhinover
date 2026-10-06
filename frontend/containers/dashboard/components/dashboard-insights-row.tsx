import React from 'react';
import { Card } from '@/components/ui/card';
import { Text } from '@/components/common/text';
import { Spinner } from '@/components/ui/spinner';
import { AlertCircle, Medal, Briefcase, CheckCircle } from 'lucide-react';
import { DashboardInsightsResponseType } from '@/services/dashboard/idashboard-service';
import { formatAmount } from '@/utils/currency';

interface DashboardInsightsRowProps {
  data?: DashboardInsightsResponseType;
  isLoading: boolean;
  isError: boolean;
}

export const DashboardInsightsRow: React.FC<DashboardInsightsRowProps> = ({ data, isLoading, isError }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-8">
      <Card className="p-0 flex flex-col min-h-[350px] border-border/40 shadow-sm overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-border/40 bg-muted/10">
          <Text weight="semibold" className="text-foreground flex items-center">
            <Medal className="w-4 h-4 mr-2 text-primary" />
            Team Leaderboard
          </Text>
        </div>
        <div className="flex-1 p-4 bg-card/50">
          {isLoading ? (
            <div className="w-full h-full flex items-center justify-center"><Spinner /></div>
          ) : isError || !data ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-destructive">
              <AlertCircle className="w-6 h-6 mb-2" />
              <Text size="sm">Failed to load leaderboard.</Text>
            </div>
          ) : data.leaderboard.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center">
              <Text color="muted">No deals won in this period.</Text>
            </div>
          ) : (
            <div className="space-y-3">
              {data.leaderboard.map((user, idx) => (
                <div key={user.userId} className="flex items-center justify-between p-3 rounded-lg border border-border/40 bg-card hover:border-primary/30 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-sm ${idx === 0 ? 'bg-amber-100 text-amber-700 border border-amber-200' : idx === 1 ? 'bg-slate-100 text-slate-700 border border-slate-200' : idx === 2 ? 'bg-orange-50 text-orange-700 border border-orange-200' : 'bg-muted text-muted-foreground'}`}>
                      {idx + 1}
                    </div>
                    <div>
                      <Text weight="semibold" size="sm" className="text-foreground">{user.firstName} {user.lastName}</Text>
                      <div className="flex items-center text-[11px] text-muted-foreground space-x-3 mt-1">
                        <span className="flex items-center font-medium"><Briefcase className="w-3 h-3 mr-1" />{user.wonDeals} deals</span>
                        <span className="flex items-center font-medium"><CheckCircle className="w-3 h-3 mr-1" />{user.tasksCompleted} tasks</span>
                      </div>
                    </div>
                  </div>
                  <Text weight="bold" className="text-foreground">{formatAmount(user.wonRevenue, 'USD')}</Text>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      <Card className="p-0 flex flex-col min-h-[350px] border-border/40 shadow-sm overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-border/40 bg-muted/10">
          <Text weight="semibold" className="text-foreground">Top Companies by Open Pipeline</Text>
        </div>
        <div className="flex-1 p-4 bg-card/50">
          {isLoading ? (
            <div className="w-full h-full flex items-center justify-center"><Spinner /></div>
          ) : isError || !data ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-destructive">
              <AlertCircle className="w-6 h-6 mb-2" />
              <Text size="sm">Failed to load top companies.</Text>
            </div>
          ) : data.topCompanies.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center">
              <Text color="muted">No open deals with companies in this period.</Text>
            </div>
          ) : (
            <div className="space-y-3">
              {data.topCompanies.map((company, idx) => (
                <div key={company.companyId} className="flex justify-between items-center p-3 rounded-lg border border-border/40 bg-card hover:border-primary/30 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className="text-muted-foreground font-semibold text-xs bg-muted/50 w-6 h-6 flex items-center justify-center rounded-md border border-border/30">{idx + 1}</div>
                    <Text weight="semibold" size="sm" className="text-foreground">{company.companyName}</Text>
                  </div>
                  <Text className="text-primary font-bold">{formatAmount(company.openPipelineValue, 'USD')}</Text>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
