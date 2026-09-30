import React, { useState, forwardRef, useCallback } from 'react';

import { debounce } from "lodash";
import { SearchIcon, X, Loader2 } from 'lucide-react';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

import { Icon } from './icon';

export interface SearchInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  onClear?: () => void;
  containerClassName?: string;
  isLoading?: boolean;
  debounceMs?: number;
}

export const TextInputSearch = forwardRef<HTMLInputElement, SearchInputProps>((
  { onClear,containerClassName, value, onChange, isLoading = false, debounceMs = 500, ...props },
  ref
) => {
  const [inputValue, setInputValue] = useState(value || '');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    handleSearch(e);
  }

  const handleSearch = useCallback(debounce((e: React.ChangeEvent<HTMLInputElement>) => {
    onChange?.(e);
  }, debounceMs), [onChange]);

  const handleClear = () => {
    setInputValue('');
    onClear?.();
  };

  return (
    <div
      className={cn(
        'flex items-center w-full border rounded-sm transition px-3 py-1 h-9',
        'focus-within:border-ring focus-within:ring-primary/20 focus-within:ring-[3px]',
        containerClassName,
      )}
      id="text-input-search"
    >
      <div>
        {isLoading ? (
          <Icon icon={Loader2} size="sm" className="animate-spin" />
        ) : (
          <Icon icon={SearchIcon} size="sm" />
        )}
      </div>
      <Input
        ref={ref}
        className="border-none pr-1 focus-visible:ring-0 focus-visible:ring-offset-0"
        value={inputValue}
        onChange={handleInputChange}
        id="text-input-search"
        {...props}
      />
      <div className="min-w-4">
        {!!inputValue && <X size={16} className="cursor-pointer hover:opacity-80 transition" onClick={handleClear} />}
      </div>
    </div>
  );
});

TextInputSearch.displayName = 'TextInputSearch';
