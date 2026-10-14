import React, { useState } from 'react';

import { CalendarIcon, ChevronLeft, X } from 'lucide-react';

import SearchableSelectPanel, {
  SearchableSelectPanelProps,
  SelectPanenlOption,
} from '@/components/common/searchable-select-panel';
import { Text } from '@/components/common/text';
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";
import { selectDateValue } from '@/constants/utils';
import { cn } from '@/lib/utils';
import { formatDateAndTime } from '@/utils/date';

interface SelectPopoverWithDateProps<T extends SelectPanenlOption> extends Omit<SearchableSelectPanelProps, 'selected' | 'onSelectionChange'> {
  label?: string;
  value: T[];
  onChange: (value: T[]) => void;
  required?: boolean;
  minDate?: string; // ISO string
  maxDate?: string; // ISO string
  canClear?: boolean;
}

export const SelectPopoverWithDate = <T extends SelectPanenlOption>(
  {
    label,
    required,
    placeholder = 'Select date',
    className,
    minDate,
    maxDate,
    value,
    onChange,
    canClear = true,
    ...props
  }: SelectPopoverWithDateProps<T>
) => {
  const [open, setOpen] = useState(false);
  const [isCustom, setCustom] = useState(false);
  const currentValue = value[0]?.value;
  const selectedDate =
    currentValue instanceof Date ||
    typeof currentValue === "string" ||
    typeof currentValue === "number"
      ? new Date(currentValue)
      : undefined;

  return (
    <div className={className}>
      {label && (
        <Text size="xs" weight="medium" color="default" className="font-semibold text-spruce-900 tracking-tight mb-1">
          {label}
          {required ? (
            <Text color="danger" as="span" className="ml-0.5">
              *
            </Text>
          ) : null}
        </Text>
      )}
      <Popover
        open={open}
        onOpenChange={(isOpen) => {
          setOpen(isOpen);
          if (!isOpen) {
            setCustom(false);
          }
        }}
      >
        <PopoverTrigger asChild>
          <div className="flex items-center justify-between h-9 px-3 rounded-[6px] border border-charcoal-200 bg-pure-white hover:border-charcoal-300 text-xs text-spruce-950 shadow-2xs transition-colors cursor-pointer w-full group">
            <span className={cn("truncate font-normal", !value[0]?.value && "text-charcoal-400")}>
              {value[0]?.value &&
              value[0]?.type === selectDateValue &&
              selectedDate
                ? formatDateAndTime(selectedDate)
                : value[0]?.label || placeholder}
            </span>
            <div className="flex items-center gap-1.5 ml-2 shrink-0">
              {value[0]?.value && canClear && (
                <button
                  type="button"
                  className="p-1 rounded-[4px] text-charcoal-400 hover:text-spruce-900 hover:bg-charcoal-100 transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChange([]);
                    setCustom(false);
                  }}
                  aria-label="Clear selection"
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
          {isCustom ? (
            <div>
              <div className="flex items-center justify-between px-3 py-2 border-b border-charcoal-100 bg-charcoal-50/50">
                <button
                  type="button"
                  onClick={() => setCustom(false)}
                  className="text-xs font-medium text-spruce-700 hover:text-spruce-950 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <ChevronLeft className="size-3.5 stroke-[2.2]" />
                  <span>Presets</span>
                </button>
                <span className="text-[11px] font-semibold text-spruce-950 uppercase tracking-wider">
                  Pick Date
                </span>
              </div>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={(date) => {
                  onChange(
                    date
                      ? [
                          {
                            label: date.toISOString(),
                            value: date,
                            type: selectDateValue,
                          } as T,
                        ]
                      : []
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
            </div>
          ) : (
            <SearchableSelectPanel
              {...props}
              className="max-h-70 border-0 shadow-none min-w-[220px]"
              cardLayout={false}
              selected={value || []}
              onSelectionChange={(val) => {
                if (val[0]?.value === selectDateValue) {
                  setCustom(true);
                } else {
                  setOpen(false);
                  onChange(val as T[]);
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
