import React from 'react';

import { SearchableSelect, SearchableSelectProps } from '@/components/common/searchable-select';
import { useSearchableCompanySelect } from '@/hooks/components/common/useSearchableCompanySelect';

export interface SearchableCompanyProps extends SearchableSelectProps {
  enabled: boolean;
  enableDefaultSelect?: boolean;
  onLoading?: (status: boolean) => void;
}

// This component can be directly used wherever company search and select is needed
export const SearchableCompanySelect = (props: SearchableCompanyProps) => {
    const { handleSearchQueryParams, companiesSearchResult  } = useSearchableCompanySelect(props);

    return (
        <SearchableSelect
            {...props}
            options={companiesSearchResult}
            onSearch={handleSearchQueryParams}
        />
    );
}

export default SearchableCompanySelect;
