import { useState, useRef, useCallback } from 'react';
import { SelectOption } from '@/components/common/searchable-select';

interface UseAsyncSearchProps {
  onSearch?: (searchTerm: string) => void;
  debounceMs?: number;
}

export const useAsyncSearch = ({ onSearch, debounceMs = 300 }: UseAsyncSearchProps = {}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<SelectOption[]>([]);
  const debounceRef = useRef<NodeJS.Timeout | undefined>(undefined);

  const handleSearchTermChange = useCallback((term: string) => {
    setSearchTerm(term);
    
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (onSearch) {
      debounceRef.current = setTimeout(() => {
        onSearch(term);
      }, debounceMs);
    }
  }, [debounceMs, onSearch]);

  const clearSearch = useCallback(() => {
    setSearchTerm('');
    setSearchResults([]);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
  }, []);

  const getFilteredOptions = useCallback((staticOptions: SelectOption[] = []) => {
    if(onSearch) {
      return staticOptions;
    }

    return staticOptions.filter(option =>
      option.label.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [onSearch, searchTerm, searchResults]);

  return {
    searchTerm,
    searchResults,
    handleSearchTermChange,
    clearSearch,
    getFilteredOptions,
  };
};