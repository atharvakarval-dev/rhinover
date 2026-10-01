import React from 'react';

import { Check } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import { Icon } from '../icon';
import { SelectOption } from '../searchable-select';
import { Text } from '../text';

interface OptionsListProps {
  options: SelectOption[];
  selected: SelectOption[];
  onOptionToggle: (option: SelectOption) => void;
}

export const OptionsList: React.FC<OptionsListProps> = ({
  options,
  selected,
  onOptionToggle,
}) => {
  const isOptionSelected = (option: SelectOption) => {
    return selected.some(selectedOption => selectedOption.value === option.value);
  };

  if (options.length === 0) {
    return (
      <div className="max-h-40 overflow-y-auto bg-background">
        <div className="p-3 bg-background">
          <Text variant="body" color="muted" className="text-center">
            No options found
          </Text>
        </div>
      </div>
    );
  }

  return (
    <div className="max-h-40 overflow-y-auto bg-background">
      {options.map((option) => {
        const isSelected = isOptionSelected(option);
        return (
          <Button
            key={option.value}
            type="button"
            variant="ghost"
            className={cn(
              "w-full flex flex-row justify-between px-3 py-2 h-auto rounded-none hover:bg-primary/5 transition-colors text-foreground",
              isSelected && "bg-primary/5"
            )}
            onClick={() => onOptionToggle(option)}
          >
            <div className="w-full flex flex-row justify-between">
              <Text variant="body">{option.label}</Text>
              {isSelected && (
                <div>
                  <Icon icon={Check} size="sm" className="text-primary" />
                </div>
              )}
            </div>
          </Button>
        );
      })}
    </div>
  );
};

OptionsList.displayName = 'OptionsList';