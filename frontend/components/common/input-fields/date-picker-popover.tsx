import React, { useState } from 'react';

import { X } from 'lucide-react';

import { Icon } from '@/components/common/icon';
import { Text } from '@/components/common/text';
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";
import { formatDateAndTime } from '@/utils/date';

interface DatePickerPanelProps {
  label: string;
  placeholder: string;
  required?: boolean;
  minDate?: string; // ISO string
  maxDate?: string; // ISO string
  value?: Date | undefined;
  onChange: (value: Date | undefined) => void;
  canClear?: boolean;
  className?: string;
}

export const DatePickerPopover = ({
  label, required, value, onChange, placeholder, minDate, maxDate, className, canClear = false,
}: DatePickerPanelProps) => {
  const [open, setOpen] = useState(false);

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
        onOpenChange={setOpen}
      >
        <PopoverTrigger asChild>
          <div className="flex items-center relative my-1 cursor-pointer">
            {!!value && canClear && (
              <Icon
                className="mr-2"
                icon={X}
                color="muted"
                onClick={() => {
                  onChange(undefined);
                }}
              />
            )}
            <Text weight="light">{value ? formatDateAndTime(value) : (placeholder || 'Select Date')}</Text>
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={value ? new Date(value) : undefined}
              onSelect={(date) => {
                onChange(date);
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
        </PopoverContent>
      </Popover>
    </div>
  )
}