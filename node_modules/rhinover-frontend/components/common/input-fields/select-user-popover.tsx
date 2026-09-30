import React, { useState } from 'react';

import SearchableSelectPanel, { SearchableSelectPanelProps } from '@/components/common/searchable-select-panel';
import { Text } from '@/components/common/text';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";
import { useSearchableUserSelect } from '@/hooks/components/common/useSearchableUserSelect';

interface SelectOption {
  value: any;
  label: string;
  [key: string]: any;
}

interface SelectUserPopoverProps extends Omit<
  SearchableSelectPanelProps, 'selected' | 'onSelectionChange' | 'options' | 'mode' | 'onSearch'
> {
  selected: Array<SelectOption>;
  onSelectionChange: (selected: SelectOption[]) => void;
  label?: string;
  trigger?: React.ReactNode;
  required?: boolean;
}

export const SelectUserPopover = (
  {
    label, required, placeholder, className, ...props
  }: SelectUserPopoverProps
) => {
  const [open, setOpen] = useState(false);
  const {
    setSearchQuery, usersSearchResult, isSearching
  } = useSearchableUserSelect({...props, enabled: open});

  return (
    <div className={className}>
      {label && (
        <Text>
          {label}
          {required ? (
            <Text color="danger" as="span">
              {' '}
              *
            </Text>
          ) : null}
        </Text>
      )}
      <Popover
        open={open}
        onOpenChange={(value) => {
          setOpen(value);
          if(!value) {
            setSearchQuery('');
          }
        }}
      >
        <PopoverTrigger asChild>
          <div className="relative cursor-pointer" onClick={() => setOpen(!open)}>
            {props.trigger || (<Text weight="light">{props.selected.length > 0 ? props.selected[0].label : placeholder}</Text>)}
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <SearchableSelectPanel
            mode='single'
            options={usersSearchResult}
            onSearch={(value) => setSearchQuery(value)}
            isLoading={isSearching}
            selected={props.selected}
            onSelectionChange={(value) => {
              setOpen(false);
              setSearchQuery('');
              props.onSelectionChange(value);
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default SelectUserPopover;
