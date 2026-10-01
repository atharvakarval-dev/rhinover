import * as React from 'react';

import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const containerVariants = cva('bg-background text-foreground flex flex-col rounded-xl border shadow-xs', {
  variants: {
    //* padding
    pad: {
      sm: 'p-3', // 0.75rem
      md: 'p-4', // 1rem
      lg: 'p-5', // 1.25rem
    },
    br: {
      default: 'rounded', //0.25rem
      lg: 'rounded-lg', //0.5 rem
      xl: 'rounded-xl', //0.75 rem, 12px
      '2xl': 'rounded-2xl', // 1rem, 16px
    },
    variant: {
      default: 'border-none', // in application almost all cards has no border
      elevated: 'shadow-md',
      bordered: 'border',
    },
  },
  defaultVariants: {
    pad: 'lg',
    br: 'default',
    variant: 'default',
  },
});

interface ContainerProps extends React.ComponentProps<'div'>, VariantProps<typeof containerVariants> {}

export const Container = ({ className, pad, br, variant, ...props }: ContainerProps) => {
  return <div data-slot="card" className={cn(containerVariants({ pad, variant, br }), className)} {...props} />;
};
