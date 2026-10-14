import React, { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';

import SearchableSelectPanel, {
  SearchableSelectPanelProps,
  SelectPanenlOption,
} from '@/components/common/searchable-select-panel';
import { Text } from '@/components/common/text';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/components/ui/popover";
import { cn } from '@/lib/utils';

interface SelectPopoverProps<T extends SelectPanenlOption> extends Omit<SearchableSelectPanelProps, 'selected' | 'onSelectionChange'> {
  label?: string;
  value: T[];
  required?: boolean;
  panelClassName?: string;
  onChange: (value: T[]) => void;
  trigger?: React.ReactNode;
  canClear?: boolean;
}

export const SelectPopover = <T extends SelectPanenlOption>(
  {
    label,
    required,
    placeholder = 'Select option',
    className,
    panelClassName,
    value = [],
    onChange,
    trigger,
    canClear = false,
    ...props
  }: SelectPopoverProps<T>
) => {
  const [open, setOpen] = useState(false);
  const selectedItem = value?.[0];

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
        onOpenChange={setOpen}
      >
        <PopoverTrigger asChild>
          {trigger ? (
            <div className="cursor-pointer">
              {trigger}
            </div>
          ) : (
            <div className="flex items-center justify-between h-9 px-3 rounded-[6px] border border-charcoal-200 bg-pure-white hover:border-charcoal-300 text-xs text-spruce-950 shadow-2xs transition-colors cursor-pointer w-full group">
              <span className={cn("truncate font-normal", !selectedItem?.label && "text-charcoal-400")}>
                {selectedItem ? selectedItem.label : placeholder}
              </span>
              <div className="flex items-center gap-1.5 ml-2 shrink-0">
                {selectedItem && canClear && (
                  <button
                    type="button"
                    className="p-1 rounded-[4px] text-charcoal-400 hover:text-spruce-900 hover:bg-charcoal-100 transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange([]);
                    }}
                    aria-label="Clear selection"
                  >
                    <X className="size-3.5 stroke-[2.2]" />
                  </button>
                )}
                <ChevronDown className="size-3.5 stroke-[2] text-charcoal-400 group-hover:text-spruce-700 transition-colors" />
              </div>
            </div>
          )}
        </PopoverTrigger>
        <PopoverContent
          className={cn("w-auto p-0 border border-charcoal-200 shadow-xl rounded-[8px] bg-pure-white overflow-hidden z-[200]", panelClassName)}
          align="start"
          sideOffset={6}
        >
          <SearchableSelectPanel
            {...props}
            cardLayout={false}
            className="min-w-[200px] border-0 shadow-none"
            selected={value || []}
            onSelectionChange={(selectedVal) => {
              setOpen(false);
              onChange(selectedVal as T[]);
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default SelectPopover;
