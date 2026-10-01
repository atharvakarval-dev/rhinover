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
  [key: string]: unknown;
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
        <Card className={cn("min-w-50", !cardLayout && 'shadow-none border-0', props.className )}>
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
                <div hidden={selectOptions.length !== 0} className='flex justify-center flex-1'> <Text>No record found.</Text> </div>
                {selectOptions?.map((option) => {
                    const isSelected = selected.some(
                      (selectedOption) => selectedOption.value === option.value)
                    ;
                    return (
                        <div
                            key={String(option.value)}
                            className={cn(
                                "py-2 flex items-center justify-between pl-1 hover:bg-primary/10 hover:cursor-pointer",
                                isSelected && 'bg-primary/10'
                            )}
                            onClick={() => {
                                handleSelectionChange(option);
                            }}
                        >
                            <Text>{option.label}</Text>
                            {isSelected && (
                                <Icon icon={Check} size="sm" className="text-primary mr-4" />
                            )}
                        </div>
                    );
                })}
            </div>
            <div hidden={!props.isLoading} className='flex justify-center'><Text className='mt-2'>Loading...</Text></div>
        </Card>
    );
}

export default SearchableSelectPanel;
