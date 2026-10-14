"use client";

import React from "react";

import { format } from "date-fns";
import { CalendarIcon, X } from "lucide-react";

import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface DatePickerInputBoxProps {
  date?: Date; // ISO string
  onChange?: (value?: string) => void;
  placeholder?: string;
  displayFormat?: string;
  minDate?: string; // ISO string
  maxDate?: string; // ISO string
  className?: string;
}

export const DatePickerInputBox: React.FC<DatePickerInputBoxProps> = ({
  date,
  onChange,
  placeholder = "Select date",
  displayFormat = "PPP",
  minDate,
  maxDate,
  className,
}) => {
  const [open, setOpen] = React.useState(false);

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
            value={date ? format(new Date(date), displayFormat) : ""}
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center cursor-pointer">
            {date ? (
              <button
                type="button"
                className="p-1.5 rounded-[4px] text-charcoal-400 hover:text-spruce-900 hover:bg-charcoal-100 transition-colors"
                onClick={(e) => {
                  onChange?.(undefined);
                  e.preventDefault();
                  e.stopPropagation();
                }}
                aria-label="Clear date"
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
        align="start"
        sideOffset={6}
        className="w-auto p-0 border border-charcoal-200 shadow-xl rounded-[8px] bg-pure-white overflow-hidden z-[110]"
        data-vaul-no-drag
      >
        <Calendar
          mode="single"
          selected={date ? new Date(date) : undefined}
          onSelect={(date) => {
            if (date) {
              onChange?.(date.toISOString());
              setOpen(false);
            } else {
              onChange?.(undefined);
              setOpen(false);
            }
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
  );
};
