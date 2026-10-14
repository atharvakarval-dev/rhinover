import React, { useState } from 'react';

import { CalendarIcon, X } from 'lucide-react';

import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";
import { cn } from '@/lib/utils';
import { formatDateAndTime } from '@/utils/date';

interface DatePickerPanelProps {
  label?: string;
  placeholder?: string;
  required?: boolean;
  minDate?: string; // ISO string
  maxDate?: string; // ISO string
  value?: Date | undefined;
  onChange: (value: Date | undefined) => void;
  canClear?: boolean;
  className?: string;
}

export const DatePickerPopover = ({
  label, required, value, onChange, placeholder = 'Select Date', minDate, maxDate, className, canClear = false,
}: DatePickerPanelProps) => {
  const [open, setOpen] = useState(false);

  return (
    <div className={className}>
      {label && (
        <label className="block text-xs font-semibold text-spruce-900 tracking-tight mb-1">
          {label}
          {required ? (
            <span className="text-destructive ml-0.5">
              *
            </span>
          ) : null}
        </label>
      )}
      <Popover
        open={open}
        onOpenChange={setOpen}
      >
        <PopoverTrigger asChild>
          <div className="flex items-center justify-between h-9 px-3 rounded-[6px] border border-charcoal-200 bg-pure-white hover:border-charcoal-300 text-xs text-spruce-950 shadow-2xs transition-colors cursor-pointer w-full group">
            <span className={cn("truncate font-normal", !value && "text-charcoal-400")}>
              {value ? formatDateAndTime(value) : placeholder}
            </span>
            <div className="flex items-center gap-1.5 ml-2 shrink-0">
              {!!value && canClear && (
                <button
                  type="button"
                  className="p-1 rounded-[4px] text-charcoal-400 hover:text-spruce-900 hover:bg-charcoal-100 transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange(undefined);
                  }}
                  aria-label="Clear date"
                >
                  <X className="size-3.5 stroke-[2.2]" />
                </button>
              )}
              <CalendarIcon className="size-3.5 stroke-[2] text-charcoal-400 group-hover:text-spruce-700 transition-colors" />
            </div>
          </div>
        </PopoverTrigger>
        <PopoverContent
          className="w-auto p-0 border border-charcoal-200 shadow-xl rounded-[8px] bg-pure-white overflow-hidden z-[110]"
          align="start"
          sideOffset={6}
        >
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
  );
};