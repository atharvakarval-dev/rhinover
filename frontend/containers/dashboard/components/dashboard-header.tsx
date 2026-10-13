import React from 'react';
import { SearchablePipelineSelect } from '@/components/common/searchable-pipeline-select';
import { SearchableUsereSelect } from '@/components/common/searchable-user-select';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DashboardAnalyticsQuery } from '@/services/dashboard/idashboard-service';
import { Calendar, RefreshCw, Download, BarChart2, TrendingUp, Filter, Users, PieChart } from 'lucide-react';
import { toast } from 'sonner';

export type DashboardTab = 'overview' | 'forecast' | 'funnel' | 'winloss' | 'team';

interface DashboardHeaderProps {
  filters: DashboardAnalyticsQuery;
  onFilterChange: (filters: Partial<DashboardAnalyticsQuery>) => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  kpiData?: any;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  filters,
  onFilterChange,
  onRefresh,
  isRefreshing,
  activeTab,
  onTabChange,
  kpiData,
}) => {
  const handlePipelineChange = React.useCallback((selected: any[]) => {
    onFilterChange({ pipelineId: selected[0]?.value });
  }, [onFilterChange]);

  const handleOwnerChange = React.useCallback((selected: any[]) => {
    onFilterChange({ ownerId: selected[0]?.value });
  }, [onFilterChange]);

  const handleExportCsv = () => {
    try {
      const rows = [
        ['Rhinover Executive Analytics Report'],
        ['Generated At', new Date().toISOString()],
        ['Date Range Scope', filters.dateRange || 'THIS_WEEK'],
        ['Pipeline Filter', filters.pipelineId ? `Pipeline #${filters.pipelineId}` : 'All Pipelines'],
        ['Owner Filter', filters.ownerId ? `User #${filters.ownerId}` : 'All Owners'],
        [],
        ['Metric', 'Value', 'Delta %'],
        ['Total Leads', kpiData?.totalLeads?.value || 0, `${kpiData?.totalLeads?.delta || 0}%`],
        ['Ongoing Deals', kpiData?.openDeals?.value || 0, `${kpiData?.openDeals?.delta || 0}%`],
        ['Won Deals', kpiData?.wonDeals?.value || 0, `${kpiData?.wonDeals?.delta || 0}%`],
        ['Pipeline Value', kpiData?.pipelineValue?.value || 0, `${kpiData?.pipelineValue?.delta || 0}%`],
        ['Won Revenue', kpiData?.wonRevenue?.value || 0, `${kpiData?.wonRevenue?.delta || 0}%`],
        ['Win Rate', `${kpiData?.winRate?.value || 0}%`, `${kpiData?.winRate?.delta || 0}%`],
        ['Avg Won Deal', kpiData?.averageDealSize?.value || 0, `${kpiData?.averageDealSize?.delta || 0}%`],
        ['Avg Ongoing Deal', kpiData?.averageOngoingDealValue?.value || 0, `${kpiData?.averageOngoingDealValue?.delta || 0}%`],
        ['Lead-to-Close (Days)', kpiData?.averageTimeToCloseLeadDays?.value || 0, `${kpiData?.averageTimeToCloseLeadDays?.delta || 0}%`],
        ['Sales Cycle (Days)', kpiData?.averageSalesCycleDays?.value || 0, `${kpiData?.averageSalesCycleDays?.delta || 0}%`],
      ];

      const csvContent = 'data:text/csv;charset=utf-8,' + rows.map(e => e.join(',')).join('\n');
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement('a');
      link.setAttribute('href', encodedUri);
      link.setAttribute('download', `rhinover_analytics_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Analytics report downloaded successfully');
    } catch {
      toast.error('Failed to export CSV report');
    }
  };

  return (
    <div className="mb-6 space-y-5">
      {/* Editorial Headline with Keyword Accents & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="size-2 rounded-[2px] bg-[#41a251]" />
            <span className="text-xs uppercase tracking-wider text-spruce-mist font-[475]">
              Executive Revenue Intelligence
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-[38px] font-[475] tracking-tight text-spruce-900 leading-tight">
            Revenue <span className="text-[#863d1c]">momentum</span> & pipeline <span className="text-[#123a88]">intelligence</span>
          </h1>
          <p className="text-sm font-[475] text-spruce-mist mt-1">
            Real-time conversion telemetry, revenue forecasting, stage velocity, and team performance matching Frappe CRM standard.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-xs font-[475] bg-pure-white hover:bg-charcoal-mist border border-charcoal-100 text-spruce-900 transition-colors shadow-none cursor-pointer"
              title="Refresh telemetry"
            >
              <RefreshCw className={`size-3.5 text-spruce-mist ${isRefreshing ? 'animate-spin text-spruce-900' : ''}`} />
              <span>Refresh</span>
            </button>
          )}

          <button
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] text-xs font-[475] bg-pure-white hover:bg-charcoal-mist border border-charcoal-100 text-spruce-900 transition-colors shadow-none cursor-pointer"
            title="Download CSV snapshot"
          >
            <Download className="size-3.5 text-spruce-mist" />
            <span>Export CSV</span>
          </button>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-[475] bg-[#eafde8] text-[#032125] border border-[#abffae]/50">
            <span className="size-1.5 rounded-full bg-[#41a251]" />
            Live sync active
          </span>
        </div>
      </div>

      {/* Filter Row — Crisp Pure White Surface with Hairline Borders */}
      <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-3 shadow-none flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <div className="w-full md:w-56">
          <Select
            value={filters.dateRange || 'THIS_WEEK'}
            onValueChange={(val) => onFilterChange({ dateRange: val })}
          >
            <SelectTrigger className="border-charcoal-100 bg-pure-white hover:border-spruce-700/40 transition-colors h-10 rounded-[2px] text-spruce-900 font-[475]">
              <div className="flex items-center gap-2 truncate">
                <Calendar className="size-3.5 text-spruce-mist" />
                <SelectValue placeholder="Date Range" />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-[2px] border-charcoal-100 bg-pure-white shadow-none">
              <SelectItem value="THIS_WEEK">This Week</SelectItem>
              <SelectItem value="LAST_7_DAYS">Last 7 Days</SelectItem>
              <SelectItem value="THIS_MONTH">This Month</SelectItem>
              <SelectItem value="LAST_30_DAYS">Last 30 Days</SelectItem>
              <SelectItem value="THIS_QUARTER">This Quarter</SelectItem>
              <SelectItem value="THIS_YEAR">This Year</SelectItem>
              <SelectItem value="CUSTOM">Custom Range</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {filters.dateRange === 'CUSTOM' && (
          <div className="flex items-center gap-2 w-full md:w-auto">
            <input
              type="date"
              value={filters.startDate || ''}
              onChange={(e) => onFilterChange({ startDate: e.target.value })}
              className="border border-charcoal-100 bg-pure-white px-2.5 py-1.5 rounded-[2px] text-xs text-spruce-900 font-[475] h-10"
              placeholder="Start Date"
            />
            <span className="text-xs text-spruce-mist">to</span>
            <input
              type="date"
              value={filters.endDate || ''}
              onChange={(e) => onFilterChange({ endDate: e.target.value })}
              className="border border-charcoal-100 bg-pure-white px-2.5 py-1.5 rounded-[2px] text-xs text-spruce-900 font-[475] h-10"
              placeholder="End Date"
            />
          </div>
        )}
        
        <div className="w-full md:flex-1">
          <SearchablePipelineSelect
            enabled
            enableDefaultSelect
            placeholder="All Pipelines"
            selected={filters.pipelineId ? [{ value: filters.pipelineId, label: 'Selected Pipeline' }] : []}
            onSelectionChange={handlePipelineChange}
            mode="single"
            allowClear
            className="border-charcoal-100 bg-pure-white hover:border-spruce-700/40 transition-colors h-10 rounded-[2px] text-spruce-900 font-[475]"
          />
        </div>
        
        <div className="w-full md:flex-1">
          <SearchableUsereSelect
            enabled
            placeholder="All Owners (Entire Team)"
            selected={filters.ownerId ? [{ value: filters.ownerId, label: 'Selected Owner' }] : []}
            onSelectionChange={handleOwnerChange}
            mode="single"
            allowClear
            className="border-charcoal-100 bg-pure-white hover:border-spruce-700/40 transition-colors h-10 rounded-[2px] text-spruce-900 font-[475]"
          />
        </div>
      </div>

      {/* Analytics Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-charcoal-100/80">
        <button
          onClick={() => onTabChange('overview')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-[475] rounded-[2px] transition-all cursor-pointer ${
            activeTab === 'overview'
              ? 'bg-[#0b363b] text-pure-white shadow-none'
              : 'text-spruce-mist hover:text-spruce-900 hover:bg-charcoal-mist'
          }`}
        >
          <BarChart2 className="size-3.5" />
          <span>Executive Overview</span>
        </button>

        <button
          onClick={() => onTabChange('forecast')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-[475] rounded-[2px] transition-all cursor-pointer ${
            activeTab === 'forecast'
              ? 'bg-[#0b363b] text-pure-white shadow-none'
              : 'text-spruce-mist hover:text-spruce-900 hover:bg-charcoal-mist'
          }`}
        >
          <TrendingUp className="size-3.5" />
          <span>Revenue Forecast & Run Rate</span>
        </button>

        <button
          onClick={() => onTabChange('funnel')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-[475] rounded-[2px] transition-all cursor-pointer ${
            activeTab === 'funnel'
              ? 'bg-[#0b363b] text-pure-white shadow-none'
              : 'text-spruce-mist hover:text-spruce-900 hover:bg-charcoal-mist'
          }`}
        >
          <Filter className="size-3.5" />
          <span>Full Conversion Funnel & Velocity</span>
        </button>

        <button
          onClick={() => onTabChange('winloss')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-[475] rounded-[2px] transition-all cursor-pointer ${
            activeTab === 'winloss'
              ? 'bg-[#0b363b] text-pure-white shadow-none'
              : 'text-spruce-mist hover:text-spruce-900 hover:bg-charcoal-mist'
          }`}
        >
          <PieChart className="size-3.5" />
          <span>Lost Reasons & Sources</span>
        </button>

        <button
          onClick={() => onTabChange('team')}
          className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-[475] rounded-[2px] transition-all cursor-pointer ${
            activeTab === 'team'
              ? 'bg-[#0b363b] text-pure-white shadow-none'
              : 'text-spruce-mist hover:text-spruce-900 hover:bg-charcoal-mist'
          }`}
        >
          <Users className="size-3.5" />
          <span>Leaderboard & Operations</span>
        </button>
      </div>
    </div>
  );
};
