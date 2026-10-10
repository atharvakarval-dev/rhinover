'use client'

import React from 'react';

import { Container } from '@/components/common/container';
import { FilterDrawer } from '@/components/common/filter-drawer';
import { SearchablePipelineSelect } from '@/components/common/searchable-pipeline-select';
import { TextInputSearch } from '@/components/common/text-input-search';
import { Spinner } from '@/components/ui/spinner';
import { useDeals } from '@/hooks/containers/deals/useDeals';

import KanbanBoard from './kanban-board/kanban-board';

const filterConfig: any = [
  {
    label: 'Created between',
    type: 'daterange',
    name: 'created_between',
    props: {
      placeholder: 'Selected created date range'
    }
  },
]

const Deals: React.FC = () => {
  const {
    handleFilterApply,
    handleDealSearch,
    handlePipelineChange,
    filters,
    pipelineLoading,
    setPipelineLoading,
  } = useDeals();

  return (
    <Container className="w-full h-full pb-8">
      {/* Page Title & Context */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-[475] tracking-tight text-spruce-900 leading-tight">
          Pipeline <span className="text-[#863d1c]">Stages</span> & Deal Velocity
        </h1>
        <p className="text-xs sm:text-sm font-[475] text-spruce-mist mt-1">
          Drag cards across stages to advance deals through your revenue lifecycle.
        </p>
      </div>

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

      {/* Board Stage Area */}
      {pipelineLoading ? (
        <div className="w-full h-96 flex justify-center items-center bg-pure-white border border-charcoal-100 rounded-[2px]">
          <Spinner />
        </div>
      ) : (
        <div className="h-[calc(100vh-250px)] min-h-[500px] overflow-hidden flex flex-1 flex-grow">
          {filters.pipeline[0]?.stages && (
            <KanbanBoard pipeline={filters.pipeline[0]} />
          )}
        </div>
      )}
    </Container>
  );
};

export default Deals;
