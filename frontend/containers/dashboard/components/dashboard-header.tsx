import React from 'react';
import { SearchablePipelineSelect } from '@/components/common/searchable-pipeline-select';
import { SearchableUsereSelect } from '@/components/common/searchable-user-select';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DashboardAnalyticsQuery } from '@/services/dashboard/idashboard-service';
import { PipelineType } from '@/services/pipelines/ipipelines-service';

interface DashboardHeaderProps {
  filters: DashboardAnalyticsQuery;
  onFilterChange: (filters: Partial<DashboardAnalyticsQuery>) => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ filters, onFilterChange }) => {
  return (
    <div className="flex flex-col md:flex-row items-center justify-between mb-6 space-y-4 md:space-y-0 md:space-x-4 p-4 bg-card border rounded-md shadow-sm">
      <div className="flex-1 w-full flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
        <div className="w-full md:w-1/4">
          <Select
            value={filters.dateRange || 'THIS_WEEK'}
            onValueChange={(val) => onFilterChange({ dateRange: val })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Date Range" />
            </SelectTrigger>
            <SelectContent>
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
            onSelectionChange={(selected: any[]) => onFilterChange({ pipelineId: selected[0]?.value })}
            mode="single"
            allowClear
          />
        </div>
        
        <div className="w-full md:w-1/3">
          <SearchableUsereSelect
            enabled
            placeholder="All Owners (Team)"
            selected={filters.ownerId ? [{ value: filters.ownerId, label: 'Selected Owner' }] : []}
            onSelectionChange={(selected: any[]) => onFilterChange({ ownerId: selected[0]?.value })}
            mode="single"
            allowClear
          />
        </div>
      </div>
    </div>
  );
};
