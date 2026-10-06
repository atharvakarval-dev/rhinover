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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
      <Card className="p-4 flex flex-col min-h-[300px]">
        <Text weight="medium" className="mb-4 flex items-center">
          <Medal className="w-4 h-4 mr-2 text-primary" />
          Team Leaderboard (Won Revenue)
        </Text>
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center"><Spinner /></div>
        ) : isError || !data ? (
          <div className="flex-1 flex flex-col items-center justify-center text-destructive">
            <AlertCircle className="w-6 h-6 mb-2" />
            <Text size="sm">Failed to load leaderboard.</Text>
          </div>
        ) : data.leaderboard.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <Text color="muted">No deals won in this period.</Text>
          </div>
        ) : (
          <div className="space-y-3 flex-1 overflow-auto">
            {data.leaderboard.map((user, idx) => (
              <div key={user.userId} className="flex items-center justify-between p-2 rounded-md bg-muted/30">
                <div className="flex items-center space-x-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${idx === 0 ? 'bg-yellow-100 text-yellow-700' : idx === 1 ? 'bg-gray-200 text-gray-700' : idx === 2 ? 'bg-orange-100 text-orange-700' : 'bg-muted text-muted-foreground'}`}>
                    {idx + 1}
                  </div>
                  <div>
                    <Text weight="medium" size="sm">{user.firstName} {user.lastName}</Text>
                    <div className="flex items-center text-xs text-muted-foreground space-x-2 mt-0.5">
                      <span className="flex items-center"><Briefcase className="w-3 h-3 mr-1" />{user.wonDeals} deals</span>
                      <span className="flex items-center"><CheckCircle className="w-3 h-3 mr-1" />{user.tasksCompleted} tasks</span>
                    </div>
                  </div>
                </div>
                <Text weight="medium">{formatAmount(user.wonRevenue, 'USD')}</Text>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-4 flex flex-col min-h-[300px]">
        <Text weight="medium" className="mb-4">Top 5 Companies by Open Pipeline</Text>
        {isLoading ? (
          <div className="flex-1 flex items-center justify-center"><Spinner /></div>
        ) : isError || !data ? (
          <div className="flex-1 flex flex-col items-center justify-center text-destructive">
            <AlertCircle className="w-6 h-6 mb-2" />
            <Text size="sm">Failed to load top companies.</Text>
          </div>
        ) : data.topCompanies.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <Text color="muted">No open deals with companies in this period.</Text>
          </div>
        ) : (
          <div className="space-y-3 flex-1 overflow-auto">
            {data.topCompanies.map((company, idx) => (
              <div key={company.companyId} className="flex justify-between items-center p-3 rounded-md border border-border/50">
                <div className="flex items-center space-x-3">
                  <div className="text-muted-foreground text-sm">#{idx + 1}</div>
                  <Text weight="medium">{company.companyName}</Text>
                </div>
                <Text className="text-primary font-medium">{formatAmount(company.openPipelineValue, 'USD')}</Text>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};
