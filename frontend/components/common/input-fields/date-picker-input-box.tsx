"use client";

import React from "react";

import { format } from "date-fns";
import { CalendarIcon, X } from "lucide-react";

import { Icon } from "@/components/common/icon";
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
        <div className="relative my-1 w-full">
          <Input
            readOnly
            className={cn("cursor-pointer", className)}
            placeholder={placeholder}
            value={date ? format(new Date(date), displayFormat) : ""}
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer px-3 py-2">
            {date ? (
              <Icon
                icon={X}
                size="sm"
                onClick={(e) => {
                  onChange?.(undefined);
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
      <PopoverContent data-vaul-no-drag>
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
