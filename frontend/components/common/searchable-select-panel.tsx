import React, { useEffect, useMemo, useState, useRef } from 'react';

import { Check } from 'lucide-react';

import { Icon } from '@/components/common/icon';
import { Text } from "@/components/common/text";
import { TextInputSearch } from '@/components/common/text-input-search';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

import { TagList } from './tag-list';

export interface SelectPanenlOption {
  value: string | number | boolean | Date | null;
  label: string;
  type?: string;
}

export interface SearchableSelectPanelProps {
    onSearch?: (value: string) => void;
    onSelectionChange: (
      selectedOptions: SelectPanenlOption[], selectedOption?: SelectPanenlOption
    )=> void;
    onRemoveTag?: (selectedOption: SelectPanenlOption) => void;
    onLoadMore?: () => void;
    options: SelectPanenlOption[];
    selected?: SelectPanenlOption[];
    mode?: 'single' | 'multiple';
    isLoading?: boolean;
    placeholder?: string;
    className?: string;
    cardLayout?: boolean;
    containerHeader?: React.ReactNode;
    selectedTagPlaceholder?: string;
}

const SearchableSelectPanel = ({ selected = [], options = [], mode = 'single', cardLayout = true, ...props }: SearchableSelectPanelProps) => {
    const [searchText, setSearchText] = useState('');
    const [allVisibleTags, setAllVisibleTags] = useState(false);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const scrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    const selectOptions = useMemo(() => {
        if(!searchText) {
            return options;
        }
        return options.filter((option) => option.label.toLocaleLowerCase().includes(searchText));
    }, [options, searchText])

    const handleScroll = () => {
      if (scrollTimer.current) {clearTimeout(scrollTimer.current);}
      scrollTimer.current = setTimeout(() => {
        const container = scrollContainerRef.current;
        if (!container || !props.onLoadMore) {return;}

        const { scrollTop, scrollHeight, clientHeight } = container;
        const scrollThreshold = 10; // Trigger when 10px from bottom

        if (scrollHeight - scrollTop - clientHeight <= scrollThreshold) {
            props.onLoadMore();
        }
      }, 250);
    };

    const handleSearch = (value: string) => {
        if(props.onSearch) {
            if (searchTimer.current) {clearTimeout(searchTimer.current);}
            searchTimer.current = setTimeout(() => props.onSearch?.(value), 500);
        } else {
            setSearchText(value);
        }
    }

    useEffect(() => () => {
      if (scrollTimer.current) {clearTimeout(scrollTimer.current);}
      if (searchTimer.current) {clearTimeout(searchTimer.current);}
    }, []);

    const handleSelectionChange = (option: SelectPanenlOption) => {
        if(mode === 'single') {
            props.onSelectionChange([option])
        } else {
            props.onSelectionChange([...selected, option], option)
        }
    }

    return (
        <Card className={cn("min-w-50 bg-pure-white border border-charcoal-200 rounded-[8px] p-1.5 shadow-md", !cardLayout && 'shadow-none border-0 p-1', props.className )}>
          {props.onSearch && (
            <TextInputSearch
                containerClassName="mb-2"
                isLoading={props.isLoading}
                placeholder={props.placeholder}
                onChange={(e) => handleSearch(e.target.value)}
                onClear={() => handleSearch('')}
            />
          )}
            <div hidden={mode !== 'multiple'} className='mt-2 mb-2 border-b-1 pb-4'>
                <TagList
                    selected={selected}
                    allVisibleTags={allVisibleTags}
                    onMoreClick={() => setAllVisibleTags(true)}
                    onRemoveTag={props.onRemoveTag}
                    placeholder={props.selectedTagPlaceholder}
                />
            </div>
            <div hidden={!props.containerHeader}>{props.containerHeader}</div>
            <div
                ref={scrollContainerRef}
                onScroll={handleScroll}
                className='max-h-60 min-h-20 overflow-y-auto'
            >
                <div hidden={selectOptions.length !== 0} className='flex justify-center flex-1 py-4'>
                  <span className="text-xs text-charcoal-400">No record found.</span>
                </div>
                {selectOptions?.map((option) => {
                    const isSelected = selected.some(
                      (selectedOption) => selectedOption.value === option.value
                    );
                    return (
                        <div
                            key={String(option.value)}
                            className={cn(
                                "py-1.5 px-2.5 mx-0.5 my-0.5 rounded-[6px] flex items-center justify-between text-xs transition-colors cursor-pointer select-none",
                                isSelected
                                  ? 'bg-spruce-50 text-spruce-950 font-semibold'
                                  : 'text-spruce-900 hover:bg-charcoal-100 hover:text-spruce-950 font-normal'
                            )}
                            onClick={() => {
                                handleSelectionChange(option);
                            }}
                        >
                            <span className="truncate">{option.label}</span>
                            {isSelected && (
                                <Icon icon={Check} size="sm" className="text-spruce-800 ml-2 shrink-0 stroke-[2.5]" />
                            )}
                        </div>
                    );
                })}
            </div>
            <div hidden={!props.isLoading} className='flex justify-center py-2'>
              <span className='text-xs text-charcoal-400'>Loading...</span>
            </div>
        </Card>
    );
}

export default SearchableSelectPanel;
