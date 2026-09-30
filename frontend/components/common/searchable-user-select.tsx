import React from 'react';

import { SearchableSelect, SearchableSelectProps } from '@/components/common/searchable-select';
import { Text } from "@/components/common/text";
import { useSearchableUserSelect } from '@/hooks/components/common/useSearchableUserSelect';

export interface SearchableUserProps extends SearchableSelectProps {
  enabled: boolean;
}

// This component can be directly used wherever user search and select is need
export const SearchableUsereSelect = (props: SearchableUserProps) => {
    const { setSearchQuery, usersSearchResult  } = useSearchableUserSelect(props);

    return (
      <SearchableSelect
        {...props}
        options={usersSearchResult}
        onSearch={(query: string) => {
            setSearchQuery(query)
        }}
      />
    );
}

export default SearchableUsereSelect;
