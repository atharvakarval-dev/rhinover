"use client";

import React, { useMemo } from "react";

import { format } from "date-fns";
import { CalendarIcon, X } from "lucide-react";
import { DateRange } from "react-day-picker";

import { Icon } from "@/components/common/icon";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DateRangePickerInputBoxProps {
    date?: DateRange;
    onChange?: (value: DateRange) => void;
    placeholder?: string;
    displayFormat?: string;
}

export const DateRangePickerInputBox: React.FC<DateRangePickerInputBoxProps> = ({
  date,
  onChange,
  placeholder = "Select date",
  displayFormat = "PPP",
}) => {
  const [open, setOpen] = React.useState(false);

  const dateDisplayValue = useMemo(() => {
    if(date?.from) {
        return date.to
            ? `${format(new Date(date.from), displayFormat)} - ${format(new Date(date.to), displayFormat)}`
            : format(new Date(date.from), displayFormat)
    }
    return '';
  }, [date, displayFormat])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="relative w-full">
          <Input
            readOnly
            className="cursor-pointer"
            placeholder={placeholder}
            value={dateDisplayValue}
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer px-3 py-2">
            {date?.from ? (
              <Icon
                icon={X}
                size="sm"
                onClick={(e) => {
                  onChange?.({ from: undefined, to: undefined });
                  e.preventDefault();
                  e.stopPropagation();
                }}
              />
            ) : (
              <Icon icon={CalendarIcon} size="sm" />
            )}
          </div>
        </div>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start" data-vaul-no-drag>
        {/* <div className="flex justify-end pr-3 pt-3">
            <Icon
                icon={X}
                size="sm"
                className="cursor-pointer"
                onClick={() => {
                  setOpen(false)
                }}
              />
        </div> */}
        <Calendar
            mode="range"
            selected={date}
            onSelect={(date: DateRange) => {
                onChange?.(date);
            }}
            required
            numberOfMonths={2}
        />
      </PopoverContent>
    </Popover>
  );
};
