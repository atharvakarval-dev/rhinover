import React, { useState } from 'react';

import { X } from 'lucide-react';

import { Icon } from '@/components/common/icon';
import SearchableSelectPanel, { SearchableSelectPanelProps } from '@/components/common/searchable-select-panel';
import { Text } from '@/components/common/text';
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";
import { selectDateValue } from '@/constants/utils';
import { formatDateAndTime } from '@/utils/date';

interface SelectPopoverWithDateProps extends Omit<SearchableSelectPanelProps, 'selected' | 'onSelectionChange'> {
  label: string;
  value: Array<{ label: string, value: any, type?: string }>;
  onChange: (value: any) => void;
  required?: boolean;
  minDate?: string; // ISO string
  maxDate?: string; // ISO string
  canClear?: boolean;
}

export const SelectPopoverWithDate = (
  {
    label,
    required,
    placeholder,
    className,
    minDate,
    maxDate,
    value,
    onChange,
    canClear = true,
    ...props
  }: SelectPopoverWithDateProps
) => {
  const [open, setOpen] = useState(false);
  const [isCustom, setCustom] = useState(false);

  return (
    <div className={className}>
      <Text>
        {label}
        {required ? (
          <Text color="danger" as="span">
            {' '}
            *
          </Text>
        ) : null}
      </Text>
      <Popover
        open={open}
        onOpenChange={(value) => {
          setOpen(value);
          if(!value) {
            setCustom(false);
          }
        }}
      >
        <PopoverTrigger asChild>
          <div className="flex items-center relative my-1 cursor-pointer">
            {value[0]?.value && canClear && (
              <Icon
                className="mr-2"
                icon={X}
                color="muted"
                onClick={() => {
                  onChange([]);
                  setCustom(false);
                }}
              />
            )}
            <Text weight="light">{value[0]?.value && value[0]?.type === selectDateValue ? formatDateAndTime(value[0].value) : (value[0]?.label || placeholder)}</Text>
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
            {isCustom ? (
              <Calendar
                mode="single"
                selected={value[0]?.value ? new Date(value[0]?.value) : undefined}
                onSelect={(date) => {
                  onChange(
                    date ? [{ label: date.toISOString(), value: date, type: selectDateValue }] : []
                  );
                  setOpen(false);
                }}
                disabled={(date) => {
                  if (minDate && date < new Date(minDate)) {
                    return true;
                  }
                  if (maxDate && date > new Date(maxDate)) {
                    return true;
                  }
                  return false;
                }}
              />
            ) : (
              <SearchableSelectPanel
                {...props}
                className='max-h-70'
                selected={value || []}
                onSelectionChange={(value) => {
                  if(value[0]?.value === selectDateValue) {
                    setCustom(true);
                  } else {
                    setOpen(false);
                    onChange(value);
                  }
                }}
              />
            )}
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default SelectPopoverWithDate;
