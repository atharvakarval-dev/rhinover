import * as React from 'react';

import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const textVariants = cva('tracking-[0.012em]', {
  variants: {
    variant: {
      caption: 'text-xs font-[475] text-spruce-mist tracking-[0.015em]',
      body: 'text-sm font-[475] text-spruce-mist leading-relaxed',
      label: 'text-sm font-[475] text-spruce-900',
      title: 'text-base font-[475] text-spruce-900 tracking-[0.01em]',
      subheading: 'text-lg md:text-xl font-[475] text-spruce-900 tracking-[0.008em]',
      heading: 'text-2xl md:text-3xl font-[475] text-spruce-900 tracking-[0.005em] leading-tight',
      display: 'text-4xl md:text-5xl font-[475] text-spruce-900 tracking-[0.002em] leading-none',
    },
    size: {
      xs: 'text-xs',
      sm: 'text-sm',
      base: 'text-base',
      lg: 'text-lg',
      xl: 'text-xl',
      '2xl': 'text-2xl',
      '3xl': 'text-3xl',
      '4xl': 'text-4xl',
    },
    weight: {
      light: 'font-light',
      normal: 'font-[475]',
      medium: 'font-[475]',
      semibold: 'font-semibold',
      bold: 'font-bold',
    },
    color: {
      default: 'text-spruce-900',
      muted: 'text-spruce-mist',
      danger: 'text-zest-700',
      success: 'text-emerald-700',
      primary: 'text-spruce-700 hover:text-spruce-900',
      primaryForeground: 'text-pure-white',
      secondary: 'text-spruce-500',
      spruceLight: 'text-spruce-200',
      verdant: 'text-verdant-300',
      wave: 'text-wave-700',
      zest: 'text-zest-700',
    },
  },
  defaultVariants: {
    color: 'default',
    variant: 'body',
    weight: 'normal',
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
