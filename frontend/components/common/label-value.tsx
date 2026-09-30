import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Text } from '@/components/common/text';

const labelValueVariants = cva('flex', {
  variants: {
    direction: {
      vertical: 'flex-col ',
      horizontal: 'flex-row items-center gap-2',
    },
  },
  defaultVariants: {
    direction: 'vertical',
  },
});

type LabelValueProps = {
  label: string;
  value: React.ReactNode;
  className?: string;
  labelProps?: VariantProps<typeof Text>;
  valueProps?: VariantProps<typeof Text>;
} & VariantProps<typeof labelValueVariants>;

export function LabelValue({ 
  label,
  value, 
  direction,
  className,
  labelProps,
  valueProps,
  ...props 
}: LabelValueProps) {
  return (
    <div className={cn(labelValueVariants({ direction }), className)} {...props}>
      <Text weight="light" size="xs" {...labelProps}>
        {label}
      </Text>
      <Text {...valueProps}>
        {value}
      </Text>
    </div>
  );
}