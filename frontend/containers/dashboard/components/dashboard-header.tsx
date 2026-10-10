import React from 'react';
import { SearchablePipelineSelect } from '@/components/common/searchable-pipeline-select';
import { SearchableUsereSelect } from '@/components/common/searchable-user-select';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DashboardAnalyticsQuery } from '@/services/dashboard/idashboard-service';
import { Sparkles, Calendar } from 'lucide-react';

interface DashboardHeaderProps {
  filters: DashboardAnalyticsQuery;
  onFilterChange: (filters: Partial<DashboardAnalyticsQuery>) => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ filters, onFilterChange }) => {
  const handlePipelineChange = React.useCallback((selected: any[]) => {
    onFilterChange({ pipelineId: selected[0]?.value });
  }, [onFilterChange]);

  const handleOwnerChange = React.useCallback((selected: any[]) => {
    onFilterChange({ ownerId: selected[0]?.value });
  }, [onFilterChange]);

  return (
    <div className="mb-8 space-y-6">
      {/* Editorial Headline with Keyword Accents */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pt-2">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="size-2 rounded-[2px] bg-verdant-300" />
            <span className="text-xs uppercase tracking-wider text-spruce-mist font-[475]">
              Real-time telemetry
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-[40px] font-[475] tracking-tight text-spruce-900 leading-tight">
            Revenue <span className="text-[#863d1c]">momentum</span> & pipeline <span className="text-[#123a88]">intelligence</span>
          </h1>
          <p className="text-sm font-[475] text-spruce-mist mt-1">
            Aggregated conversion metrics, sales cycle velocity, and active pipeline health.
          </p>
        </div>

        <div className="hidden sm:flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-[475] bg-[#eafde8] text-[#032125] border border-[#abffae]/50">
            <span className="size-1.5 rounded-full bg-[#41a251]" />
            Live sync active
          </span>
        </div>
      </div>

      {/* Filter Row — Crisp Pure White Surface with Hairline Borders */}
      <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-3 shadow-none flex flex-col md:flex-row gap-3">
        <div className="w-full md:w-1/4">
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
              <SelectItem value="THIS_MONTH">This Month</SelectItem>
              <SelectItem value="THIS_QUARTER">This Quarter</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        <div className="w-full md:w-1/3">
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
        
        <div className="w-full md:w-1/3">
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
    </div>
  );
};
