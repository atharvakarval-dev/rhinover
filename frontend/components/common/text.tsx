import * as React from 'react';

import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const textVariants = cva('', {
  /* the order of variants matter on which class will be applied */
  variants: {
    variant: {
      caption: 'text-xs font-normal',
      body: 'text-sm font-normal',
      label: 'text-sm font-semibold',
      title: 'text-base font-semibold',
      subheading: 'text-lg font-semibold',
      heading: 'text-2xl font-semibold',
    },
    size: {
      xs: 'text-xs',
      sm: 'text-sm',
      base: 'text-base',
      lg: 'text-lg',
      xl: 'text-xl',
    },
    weight: {
      normal: 'font-normal',
      light: 'font-light',
      medium: 'font-medium',
      semibold: 'font-semibold',
      bold: 'font-bold',
    },
    color: {
      default: 'text-foreground',
      muted: 'text-muted-foreground',
      danger: 'text-destructive',
      success: 'text-success-foreground',
      primary: 'text-primary',
      primaryForeground: 'text-primary-foreground',
      secondary: 'text-secondary-foreground',
    },
  },
  defaultVariants: {
    color: 'default',
    variant: 'body',
  },
});

type TextProps = {
  children?: React.ReactNode;
  className?: string;
  onClick?: () => void ;
  as?: keyof React.JSX.IntrinsicElements;
} & VariantProps<typeof textVariants>;

export function Text({ as: Component = 'p', className, size, weight, color, variant, children, ...props }: TextProps) {
  return (
    <Component className={cn(textVariants({ variant, size, weight, color }), className)} {...props}>
      {children}
    </Component>
  );
}
