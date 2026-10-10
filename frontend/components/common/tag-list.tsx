import React from 'react';

import { X } from 'lucide-react';

import { Button } from '@/components/ui/button';

import { Icon } from './icon';
import { SelectOption } from './searchable-select';
import { Text } from './text';

interface TagListProps {
  selected: SelectOption[];
  onRemoveTag?: (option: SelectOption) => void;
  placeholder?: string;
  maxVisibleTags?: number;
  allVisibleTags?: boolean;
  onMoreClick?: () => void;
  allowClear?: boolean;
}

export const TagList: React.FC<TagListProps> = ({
  selected,
  onRemoveTag,
  placeholder = 'Select options...',
  maxVisibleTags = 2,
  onMoreClick,
  allowClear = true,
  allVisibleTags = false,
}) => {
  const visibleTags = allVisibleTags ? selected : selected.slice(0, maxVisibleTags);
  const hiddenCount = selected.length - maxVisibleTags;

  return (
    <div className="flex items-center flex-wrap gap-1.5 flex-1 min-h-6">
      {selected.length === 0 && (
        <Text variant="caption" color="muted">
          {placeholder}
        </Text>
      )}

      {visibleTags.map((option) => (
        <div
          key={option.value}
          className="flex items-center gap-1.5 bg-charcoal-mist border border-charcoal-100 text-spruce-900 rounded-[2px] px-2 py-0.5"
        >
          <Text variant="caption" className="text-spruce-900 font-[475]">
            {option.label}
          </Text>
          {allowClear && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-3.5 w-3.5 hover:text-zest-700 hover:bg-transparent transition-colors p-0 rounded-full"
              onClick={(e) => {
                e.stopPropagation();
                if (onRemoveTag) {
                  onRemoveTag(option);
                }
              }}
            >
              <div className='w-full flex justify-center'>
                <Icon icon={X} size="xs" />
              </div>
            </Button>
          )}
        </div>
      ))}

      {!allVisibleTags && hiddenCount > 0 && (
        <Button
          type="button"
          variant="ghost"
          className="rounded-[2px] px-2 py-0.5 h-auto bg-wave-frost/40 text-wave-700 hover:bg-wave-frost transition-colors text-xs"
          onClick={(e) => {
            e.stopPropagation();
            onMoreClick?.();
          }}
        >
          <Text variant="caption" className="text-wave-700">
            +{hiddenCount} more
          </Text>
        </Button>
      )}
    </div>
  );
};

TagList.displayName = 'TagList';
