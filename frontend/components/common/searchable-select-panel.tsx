import React, { useMemo, useState, useRef, useCallback } from 'react';

import { debounce } from "lodash";
import { Check } from 'lucide-react';

import { Icon } from '@/components/common/icon';
import { Text } from "@/components/common/text";
import { TextInputSearch } from '@/components/common/text-input-search';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

import { TagList } from './tag-list';

export interface SelectPanenlOption {
  value: any;
  label: string;
  [key: string]: any;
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

    const selectOptions = useMemo(() => {
        if(!searchText) {
            return options;
        }
        return options.filter((option) => option.label.toLocaleLowerCase().includes(searchText));
    }, [options, searchText])

    const handleScroll = useCallback(() => {
      if(props.onLoadMore) {
        debounceScroll();
      }
    }, []);

    // eslint-disable-next-line react-hooks/use-memo
    const debounceScroll = useCallback(debounce(() => {
        const container = scrollContainerRef.current;
        if (!container) {return;}

        const { scrollTop, scrollHeight, clientHeight } = container;
        const scrollThreshold = 10; // Trigger when 10px from bottom

        if (props.onLoadMore && scrollHeight - scrollTop - clientHeight <= scrollThreshold) {
            props.onLoadMore();
        }
    }, 1000), [props, scrollContainerRef]);

    const handleSearch = (value: string) => {
        if(props.onSearch) {
            debounceSearchText(value);
        } else {
            setSearchText(value);
        }
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
    const debounceSearchText = useCallback(debounce((value: string) => {
        if(props.onSearch) {props.onSearch(value);}
    }, 1000), [])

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
                            key={option.value}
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
