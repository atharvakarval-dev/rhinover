import React, { useEffect, useMemo, useRef, useState, forwardRef } from 'react';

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
  { onClear, containerClassName, value, onChange, isLoading = false, debounceMs = 500, ...props },
  ref
) => {
  const [inputValue, setInputValue] = useState(value || '');
  const onChangeRef = useRef(onChange);
  useEffect(() => { onChangeRef.current = onChange; }, [onChange]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    handleSearch(e);
  }

  const handleSearch = useMemo(
    () =>
      debounce((event: React.ChangeEvent<HTMLInputElement>) => {
        onChangeRef.current?.(event);
      }, debounceMs),
    [debounceMs],
  );

  useEffect(() => () => handleSearch.cancel(), [handleSearch]);

  const handleClear = () => {
    handleSearch.cancel();
    setInputValue('');
    onClear?.();
  };

  return (
    <div
      className={cn(
        'flex items-center w-full border border-charcoal-100 bg-pure-white rounded-[2px] transition-all px-3 h-10',
        'focus-within:border-spruce-700 focus-within:shadow-[0_0_0_4px_#abffae]',
        containerClassName,
      )}
      id="text-input-search"
    >
      <div className="text-spruce-mist mr-2">
        {isLoading ? (
          <Icon icon={Loader2} size="sm" className="animate-spin" />
        ) : (
          <Icon icon={SearchIcon} size="sm" />
        )}
      </div>
      <Input
        ref={ref}
        className="border-none shadow-none focus-visible:shadow-none bg-transparent p-0 h-full text-spruce-900 font-[475] placeholder:text-spruce-mist/60 text-sm"
        value={inputValue}
        onChange={handleInputChange}
        id="text-input-search"
        {...props}
      />
      <div className="min-w-4 text-spruce-mist">
        {!!inputValue && <X size={15} className="cursor-pointer hover:text-spruce-900 transition" onClick={handleClear} />}
      </div>
    </div>
  );
});

TextInputSearch.displayName = 'TextInputSearch';
