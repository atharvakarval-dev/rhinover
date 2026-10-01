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
    <Container className="w-full h-full">
      <div className='grid grid-cols-12'>
        <div className="col-span-3">
          <TextInputSearch
            disabled={filters.pipeline.length === 0}
            onChange={(e) => handleDealSearch(e.target.value)}
            onClear={() =>
              handleDealSearch('')
            }
            placeholder='Search Deal by name'
          />
        </div>
        <div className="col-span-3 col-start-9">
          <SearchablePipelineSelect
            enabled
            enableDefaultSelect
            placeholder="Select Pipeline"
            selected={filters.pipeline}
            onSelectionChange={handlePipelineChange}
            onLoading={setPipelineLoading}
            mode="single"
            allowClear={false}
          />
        </div>
        <div className='col-span-1 pl-1'>
          <FilterDrawer
            filters={filterConfig}
            onApply={handleFilterApply}
          />
        </div>
      </div>
      {pipelineLoading ? (
        <div className="w-full h-full flex justify-center items-center">
          <Spinner />
        </div>
      ) : (
        <div className="h-full overflow-hidden flex flex-1 flex-grow mt-4">
          {filters.pipeline[0]?.stages && (
            <KanbanBoard pipeline={filters.pipeline[0]} />
          )}
        </div>
      )}
    </Container>
  );
};

export default Deals;
