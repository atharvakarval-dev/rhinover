import React, { useState } from 'react';

import SearchableSelectPanel, { SearchableSelectPanelProps } from '@/components/common/searchable-select-panel';
import { Text } from '@/components/common/text';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";

interface SelectPopoverProps extends Omit<SearchableSelectPanelProps, 'selected' | 'onSelectionChange'> {
  label?: string;
  value: any;
  required?: boolean;
  panelClassName?: string;
  onChange: (value: any) => void;
  trigger?: React.ReactNode;
}

export const SelectPopover = (
  {
    label, required, placeholder, className, panelClassName, value, onChange, trigger, ...props
  }: SelectPopoverProps
) => {
  const [open, setOpen] = useState(false);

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
        onOpenChange={setOpen}
      >
        <PopoverTrigger asChild>
          <div className="relative my-1 cursor-pointer" onClick={() => setOpen(!open)}>
            {trigger || <Text weight="light">{value[0] ? value[0].label : placeholder}</Text>}
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <SearchableSelectPanel
            {...props}
            className={panelClassName}
            selected={value || []}
            onSelectionChange={(value) => {
              setOpen(false);
              onChange(value);
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default SelectPopover;
