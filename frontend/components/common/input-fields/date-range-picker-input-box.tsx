"use client";

import React, { useMemo } from "react";

import { format } from "date-fns";
import { CalendarIcon, X } from "lucide-react";
import { DateRange } from "react-day-picker";

import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface DateRangePickerInputBoxProps {
  date?: DateRange;
  onChange?: (value: DateRange) => void;
  placeholder?: string;
  displayFormat?: string;
  className?: string;
}

export const DateRangePickerInputBox: React.FC<DateRangePickerInputBoxProps> = ({
  date,
  onChange,
  placeholder = "Select date range",
  displayFormat = "PPP",
  className,
}) => {
  const [open, setOpen] = React.useState(false);

  const dateDisplayValue = useMemo(() => {
    if (date?.from) {
      return date.to
        ? `${format(new Date(date.from), displayFormat)} - ${format(new Date(date.to), displayFormat)}`
        : format(new Date(date.from), displayFormat);
    }
    return "";
  }, [date, displayFormat]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <div className="relative my-1 w-full group">
          <Input
            readOnly
            className={cn(
              "cursor-pointer pr-9 h-9 text-xs rounded-[6px] border border-charcoal-200 bg-pure-white text-spruce-950 placeholder:text-charcoal-400 font-normal transition-all hover:border-charcoal-300 focus:border-spruce-700 shadow-2xs",
              className
            )}
            placeholder={placeholder}
            value={dateDisplayValue}
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center cursor-pointer">
            {date?.from ? (
              <button
                type="button"
                className="p-1.5 rounded-[4px] text-charcoal-400 hover:text-spruce-900 hover:bg-charcoal-100 transition-colors"
                onClick={(e) => {
                  onChange?.({ from: undefined, to: undefined });
                  e.preventDefault();
                  e.stopPropagation();
                }}
                aria-label="Clear date range"
              >
                <X className="size-3.5 stroke-[2.2]" />
              </button>
            ) : (
              <div className="p-1.5 text-charcoal-400 group-hover:text-spruce-700 transition-colors pointer-events-none">
                <CalendarIcon className="size-3.5 stroke-[2]" />
              </div>
            )}
          </div>
        </div>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-0 border border-charcoal-200 shadow-xl rounded-[8px] bg-pure-white overflow-hidden z-[110]"
        align="start"
        sideOffset={6}
        data-vaul-no-drag
      >
        <Calendar
          mode="range"
          selected={date}
          onSelect={(date: DateRange | undefined) => {
            if (date) {
              onChange?.(date);
            }
          }}
          required
          numberOfMonths={2}
        />
      </PopoverContent>
    </Popover>
  );
};
