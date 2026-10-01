import React, { useState } from "react";

import { ChevronDown } from "lucide-react";

import { useAsyncSearch } from "@/hooks/components/common/useAsyncSearch";
import { useDropdownState } from "@/hooks/components/common/useDropdownState";
import { cn } from "@/lib/utils";

import { Icon } from "../icon";
import { TagList } from "../tag-list";
import { TextInputSearch } from "../text-input-search";
import { OptionsList } from "./options-list";

export interface SelectOption {
  value: any;
  label: string;
  stages?: { id?: number; name?: string }[];
}

export interface SearchableSelectProps {
  options?: SelectOption[];
  selected: SelectOption[];
  mode?: "single" | "multiple";
  onSelectionChange: (selected: SelectOption[]) => void;
  onSearch?: (searchTerm: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  className?: string;
  disabled?: boolean;
  maxVisibleTags?: number;
  debounceMs?: number;
  allowClear?: boolean;
  isLoadingOptions?: boolean;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  options = [],
  selected,
  mode,
  onSelectionChange,
  onSearch,
  placeholder = "Select options...",
  searchPlaceholder = "Search...",
  className,
  disabled = false,
  maxVisibleTags = 3,
  debounceMs = 300,
  allowClear = true,
  isLoadingOptions = false,
}) => {
  const [showSelectedValues, setShowSelectedValues] = useState(false);
  const asyncSearch = useAsyncSearch({ onSearch, debounceMs });
  const { isOpen, containerRef, inputRef, handleToggle } = useDropdownState({
    disabled,
    onClose: () => {
      asyncSearch.clearSearch();
      setShowSelectedValues(false);
    },
  });

  const filteredOptions = asyncSearch.getFilteredOptions(options);

  const handleOptionToggle = (option: SelectOption) => {
    if (mode === "single") {
      onSelectionChange([option]);
      handleToggle();
    } else {
      const isSelected = selected.some(
        (selectedOption) => selectedOption.value === option.value,
      );
      if (isSelected) {
        onSelectionChange(
          selected.filter(
            (selectedOption) => selectedOption.value !== option.value,
          ),
        );
      } else {
        onSelectionChange([...selected, option]);
      }
    }
    asyncSearch.clearSearch();

    // Keep focus on search input after selection
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };

  const handleRemoveTag = (optionToRemove: SelectOption) => {
    onSelectionChange(
      selected.filter((option) => option.value !== optionToRemove.value),
    );
  };

  const handleMoreClick = () => {
    setShowSelectedValues(true);
    if (!isOpen) {
      handleToggle();
    }
  };

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <div
        className={cn(
          "flex items-center min-h-9 w-full rounded-sm border border-input bg-background transition-colors px-3 py-1 gap-2",

          "focus-within:border-ring focus-within:ring-ring/50 focus-within:ring-[2px]",
          disabled && "opacity-50 cursor-not-allowed",
          !disabled && "cursor-pointer",
        )}
        onClick={handleToggle}
      >
        <TagList
          selected={selected}
          onRemoveTag={handleRemoveTag}
          placeholder={placeholder}
          maxVisibleTags={maxVisibleTags}
          onMoreClick={handleMoreClick}
          allowClear={allowClear}
        />

        <Icon
          icon={ChevronDown}
          size="sm"
          className={cn(
            "text-muted-foreground transition-transform",
            isOpen && "rotate-180",
          )}
        />
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-background border border-input rounded-sm shadow-lg overflow-hidden">
          <div className="p-2 border-b border-input bg-background">
            <TextInputSearch
              ref={inputRef}
              value={asyncSearch.searchTerm}
              onChange={(e) => {
                asyncSearch.handleSearchTermChange(e.target.value);
                setShowSelectedValues(false);
              }}
              onClear={() => {
                asyncSearch.clearSearch();
                setShowSelectedValues(false);
              }}
              placeholder={searchPlaceholder}
              isLoading={isLoadingOptions}
              containerClassName="border rounded-sm"
            />
          </div>

          <OptionsList
            options={showSelectedValues ? selected : filteredOptions}
            selected={selected}
            onOptionToggle={handleOptionToggle}
          />
        </div>
      )}
    </div>
  );
};

SearchableSelect.displayName = "SearchableSelect";
