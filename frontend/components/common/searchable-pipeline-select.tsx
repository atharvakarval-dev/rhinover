import React from 'react';

import { SearchableSelect, SearchableSelectProps } from '@/components/common/searchable-select';
import { useSearchablePipelineSelect } from '@/hooks/components/common/useSearchablePipelineSelect';

export interface SearchablePipelineProps extends SearchableSelectProps {
  enabled: boolean;
  enableDefaultSelect?: boolean;
  onLoading?: (status: boolean) => void;
}

// This component can be directly used wherever pipeline search and select is need
export const SearchablePipelineSelect = (props: SearchablePipelineProps) => {
    const { setSearchQuery, pipelinesSearchResult, isSearching } = useSearchablePipelineSelect(props);

    return (
        <SearchableSelect
            {...props}
            options={pipelinesSearchResult}
            isLoadingOptions={isSearching}
            onSearch={(query: string) => {
                setSearchQuery(query)
            }}
        />
    );
}

export default SearchablePipelineSelect;
