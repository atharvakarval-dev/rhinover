import React from 'react';

import { SearchableSelect, SearchableSelectProps } from '@/components/common/searchable-select';
import { useSearchableContactSelect } from '@/hooks/components/common/useSearchableContactSelect';

export interface SearchableContactProps extends SearchableSelectProps {
  enabled: boolean;
  enableDefaultSelect?: boolean;
  onLoading?: (status: boolean) => void;
}

// This component can be directly used wherever contact search and select is needed
export const SearchableContactSelect = (props: SearchableContactProps) => {
    const { handleSearchQueryParams, contactsSearchResult  } = useSearchableContactSelect(props);
    
    return (
        <SearchableSelect
            {...props}
            options={contactsSearchResult}
            onSearch={handleSearchQueryParams}
        />
    );
}

export default SearchableContactSelect