'use client';

import React, { useState } from 'react';
import { LayoutGrid, List } from 'lucide-react';

import { Container } from '@/components/common/container';
import { FilterDrawer } from '@/components/common/filter-drawer';
import { SearchablePipelineSelect } from '@/components/common/searchable-pipeline-select';
import { TextInputSearch } from '@/components/common/text-input-search';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';
import { useDeals } from '@/hooks/containers/deals/useDeals';
import { useDealsListApi } from '@/hooks/http-api/deals/useDealsListApi';

import KanbanBoard from './kanban-board/kanban-board';
import { DealListTable } from './list/deal-list-table';

import { ViewControls } from '@/components/common/view-controls';
import { FilterGroup, SavedView } from '@/services/search/search-service';

const filterConfig: any = [
  {
    label: 'Created between',
    type: 'daterange',
    name: 'created_between',
    props: {
      placeholder: 'Selected created date range'
    }
  },
];

const Deals: React.FC = () => {
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [activeView, setActiveView] = useState<SavedView | null>(null);
  const [currentFilters, setCurrentFilters] = useState<FilterGroup>({
    id: 'default',
    operator: 'AND',
    rules: [],
  });
  const [visibleColumns, setVisibleColumns] = useState<string[]>([
    'name',
    'amount',
    'currency',
    'priority',
    'type',
    'updatedAt',
  ]);

  const {
    handleFilterApply,
    handleDealSearch,
    handlePipelineChange,
    filters,
    pipelineLoading,
    setPipelineLoading,
  } = useDeals();

  const handleSelectView = (view: SavedView) => {
    setActiveView(view);
    if (view.viewType) {
      setViewMode(view.viewType);
    }
  };

  const {
    data: dealsListData,
    isLoading: isDealsListLoading,
    refetch: refetchDeals,
    isFetching: isFetchingDeals,
  } = useDealsListApi({
    pipelineId: filters.pipeline[0]?.value,
    search: filters.search || undefined,
    take: 50,
  });

  return (
    <Container className="w-full h-full pb-8">
      {/* Page Title & Context */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-[475] tracking-tight text-spruce-900 leading-tight">
            Pipeline <span className="text-[#863d1c]">Stages</span> & Deal Velocity
          </h1>
          <p className="text-xs sm:text-sm font-[475] text-spruce-mist mt-1">
            Drag cards across stages to advance deals through your revenue lifecycle.
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center bg-pure-white border border-charcoal-100 p-0.5 rounded-[2px] shadow-xs">
          <Button
            variant={viewMode === 'kanban' ? 'outline' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('kanban')}
            className={`h-7 px-2.5 text-xs rounded-[2px] font-medium transition-colors ${
              viewMode === 'kanban'
                ? 'bg-charcoal-mist text-spruce-900 border-charcoal-200'
                : 'text-spruce-mist hover:text-spruce-900 border-transparent'
            }`}
          >
            <LayoutGrid className="size-3.5 mr-1" />
            Kanban Board
          </Button>
          <Button
            variant={viewMode === 'list' ? 'outline' : 'ghost'}
            size="sm"
            onClick={() => setViewMode('list')}
            className={`h-7 px-2.5 text-xs rounded-[2px] font-medium transition-colors ${
              viewMode === 'list'
                ? 'bg-charcoal-mist text-spruce-900 border-charcoal-200'
                : 'text-spruce-mist hover:text-spruce-900 border-transparent'
            }`}
          >
            <List className="size-3.5 mr-1" />
            List Table
          </Button>
        </div>
      </div>

      {/* ViewControls Bar */}
      <ViewControls
        objectType="deal"
        activeView={activeView}
        onChangeView={handleSelectView}
        currentFilters={currentFilters}
        onChangeFilters={setCurrentFilters}
        visibleColumns={visibleColumns}
        onChangeColumns={setVisibleColumns}
        onRefresh={() => refetchDeals()}
        isRefreshing={isFetchingDeals}
      />

      {/* Toolbar Controls */}
      <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-3 mb-6 flex flex-col md:flex-row items-center gap-3">
        <div className="w-full md:w-1/3">
          <TextInputSearch
            disabled={filters.pipeline.length === 0}
            onChange={(e) => handleDealSearch(e.target.value)}
            onClear={() => handleDealSearch('')}
            placeholder="Search deals by name…"
          />
        </div>
        <div className="w-full md:w-1/3 md:ml-auto flex items-center gap-2">
          <SearchablePipelineSelect
            enabled
            enableDefaultSelect
            placeholder="Select Pipeline"
            selected={filters.pipeline}
            onSelectionChange={handlePipelineChange}
            onLoading={setPipelineLoading}
            mode="single"
            allowClear={false}
            className="w-full rounded-[2px] border-charcoal-100 bg-pure-white font-[475]"
          />
          <FilterDrawer
            filters={filterConfig}
            onApply={handleFilterApply}
          />
        </div>
      </div>

      {/* Content Area */}
      {viewMode === 'kanban' ? (
        pipelineLoading ? (
          <div className="w-full h-96 flex justify-center items-center bg-pure-white border border-charcoal-100 rounded-[2px]">
            <Spinner />
          </div>
        ) : (
          <div className="h-[calc(100vh-250px)] min-h-[500px] overflow-hidden flex flex-1 flex-grow">
            {filters.pipeline[0]?.stages && (
              <KanbanBoard pipeline={filters.pipeline[0]} />
            )}
          </div>
        )
      ) : (
        <DealListTable
          deals={dealsListData?.data || []}
          isLoading={isDealsListLoading}
          visibleColumns={visibleColumns}
        />
      )}
    </Container>
  );
};

export default Deals;
