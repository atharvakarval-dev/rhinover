'use client';

import { CrmCsv } from "@/components/common/crm-csv";
import React, { useState } from 'react';
import Link from 'next/link';
import { LayoutGrid, List, Archive, Briefcase } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';

import { Container } from '@/components/common/container';
import { PageHeader } from '@/components/common/page-header';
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
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [showArchived, setShowArchived] = useState(false);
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

  const effectiveViewMode = showArchived ? 'list' : viewMode;

  const {
    data: dealsListData,
    isLoading: isDealsListLoading,
    refetch: refetchDeals,
    isFetching: isFetchingDeals,
  } = useDealsListApi({
    pipelineId: filters.pipeline[0]?.value,
    search: filters.search || undefined,
    archived: showArchived || undefined,
    take: effectiveViewMode === 'list' ? 50 : 1,
  });

  return (
    <Container className="w-full h-full pb-8">
      <PageHeader
        icon={Briefcase}
        title="Pipeline Stages & Deal Velocity"
        badge={isDealsListLoading && dealsListData === undefined ? '…' : (dealsListData?.total ?? 0)}
        description="Drag cards across stages to advance deals through your revenue lifecycle."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-pure-white border border-charcoal-200 p-0.5 rounded-[4px] shadow-xs h-8.5">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowArchived(false)}
                className={`h-7.5 px-2.5 text-xs rounded-[3px] font-medium transition-colors cursor-pointer ${
                  !showArchived
                    ? 'bg-charcoal-100 text-spruce-950 font-semibold shadow-2xs'
                    : 'text-spruce-600 hover:text-spruce-900 hover:bg-transparent'
                }`}
              >
                Active
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setShowArchived(true);
                  setViewMode('list');
                }}
                className={`h-7.5 px-2.5 text-xs rounded-[3px] font-medium transition-colors cursor-pointer gap-1.5 ${
                  showArchived
                    ? 'bg-charcoal-100 text-spruce-950 font-semibold shadow-2xs'
                    : 'text-spruce-600 hover:text-spruce-900 hover:bg-transparent'
                }`}
              >
                <Archive className="size-3" />
                Archived
              </Button>
            </div>
            {!showArchived && (
              <div className="flex items-center bg-pure-white border border-charcoal-200 p-0.5 rounded-[4px] shadow-xs h-8.5">
                <CrmCsv resource="deals" />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('kanban')}
                  className={`h-7.5 px-2.5 text-xs rounded-[3px] font-medium transition-colors cursor-pointer gap-1.5 ${
                    viewMode === 'kanban'
                      ? 'bg-charcoal-100 text-spruce-950 font-semibold shadow-2xs'
                      : 'text-spruce-600 hover:text-spruce-900 hover:bg-transparent'
                  }`}
                >
                  <LayoutGrid className="size-3.5" />
                  Kanban Board
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className={`h-7.5 px-2.5 text-xs rounded-[3px] font-medium transition-colors cursor-pointer gap-1.5 ${
                    viewMode === 'list'
                      ? 'bg-charcoal-100 text-spruce-950 font-semibold shadow-2xs'
                      : 'text-spruce-600 hover:text-spruce-900 hover:bg-transparent'
                  }`}
                >
                  <List className="size-3.5" />
                  List Table
                </Button>
              </div>
            )}
          </div>
        }
      />

      {/* ViewControls Bar */}
      <ViewControls
        objectType="deal"
        activeView={activeView}
        onChangeView={handleSelectView}
        currentFilters={currentFilters}
        onChangeFilters={setCurrentFilters}
        visibleColumns={visibleColumns}
        onChangeColumns={setVisibleColumns}
        onRefresh={() => {
          void refetchDeals();
          void queryClient.invalidateQueries({ queryKey: ['kanban-stage-deals'] });
        }}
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
      {effectiveViewMode === 'kanban' && <div>
        {pipelineLoading ? (
          <div className="w-full h-96 flex justify-center items-center bg-pure-white border border-charcoal-100 rounded-[2px]">
            <Spinner />
          </div>
        ) : !filters.pipeline[0] ? (
          <div className="w-full h-72 flex flex-col justify-center items-center gap-3 bg-pure-white border border-charcoal-100 rounded-[2px] p-6 text-center">
            <p className="text-sm font-semibold text-spruce-900">No pipeline selected</p>
            <p className="text-xs text-spruce-mist max-w-sm">
              Create or select a pipeline to start tracking deals on your Kanban board.
            </p>
            <Link
              href="/pipelines"
              className="inline-flex h-8.5 items-center px-3.5 rounded-[4px] bg-spruce-900 text-pure-white text-xs font-medium hover:bg-spruce-800 transition-colors"
            >
              Manage Pipelines
            </Link>
          </div>
        ) : (
          <div className="h-[calc(100vh-250px)] min-h-[500px] overflow-hidden flex flex-1 flex-grow">
            {filters.pipeline[0]?.stages && (
              <KanbanBoard key={filters.pipeline[0].value} pipeline={filters.pipeline[0]} search={filters.search} />
            )}
          </div>
        )}
      </div>}

      {effectiveViewMode === 'list' && <div>
        <DealListTable
          deals={dealsListData?.data || []}
          isLoading={isDealsListLoading}
          visibleColumns={visibleColumns}
          isArchivedView={showArchived}
        />
      </div>}
    </Container>
  );
};

export default Deals;
