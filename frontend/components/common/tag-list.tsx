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
    <div className="flex items-center flex-wrap gap-1 flex-1 min-h-6">
      {selected.length === 0 && (
        <Text variant="caption" color="muted">
          {placeholder}
        </Text>
      )}

      {visibleTags.map((option) => (
        <div
          key={option.value}
          className="flex items-center gap-1 bg-primary/10 rounded px-2 py-1"
        >
          <Text variant="caption" >
            {option.label}
          </Text>
          {allowClear && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-4 w-4 hover:text-primary/70 hover:bg-primary/20 transition-colors p-0"
              onClick={(e) => {
                e.stopPropagation();
                if (onRemoveTag) {
                  onRemoveTag(option);
                }
              }}
            >
              <div className='w-full flex justify-center'>
                <Icon icon={X} size="xs"  />
              </div>
            </Button>
          )}
        </div>
      ))}

      {!allVisibleTags && hiddenCount > 0 && (
        <Button
          type="button"
          variant="ghost"
          className="rounded px-2 py-1 h-auto hover:bg-primary/10 transition-colors"
          onClick={(e) => {
            e.stopPropagation();
            onMoreClick?.();
          }}
        >
          <Text variant="caption" >
            +{hiddenCount} more
          </Text>
        </Button>
      )}
    </div>
  );
};

TagList.displayName = 'TagList';
