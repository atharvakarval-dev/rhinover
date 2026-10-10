import * as React from 'react';

import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const containerVariants = cva('bg-transparent text-foreground flex flex-col rounded-[2px]', {
  variants: {
    pad: {
      none: 'p-0',
      sm: 'p-3',
      md: 'p-5',
      lg: 'p-6',
      xl: 'p-8',
    },
    br: {
      default: 'rounded-[2px]',
      none: 'rounded-none',
      sm: 'rounded-[2px]',
      lg: 'rounded-[2px]',
      xl: 'rounded-[2px]',
      '2xl': 'rounded-[2px]',
    },
    variant: {
      default: 'border-none',
      elevated: 'bg-card border border-charcoal-100 shadow-none',
      bordered: 'border border-charcoal-100',
      tinted: 'bg-charcoal-mist border border-charcoal-100',
    },
  },
  defaultVariants: {
    pad: 'none',
    br: 'default',
    variant: 'default',
  },
});

interface ContainerProps extends React.ComponentProps<'div'>, VariantProps<typeof containerVariants> {}

export const Container = ({ className, pad, br, variant, ...props }: ContainerProps) => {
  return <div data-slot="container" className={cn(containerVariants({ pad, variant, br }), className)} {...props} />;
};
