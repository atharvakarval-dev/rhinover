import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { LoaderCircle, type LucideIcon } from 'lucide-react';
import { Icon } from '@/components/common/icon';

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  'inline-flex items-center cursor-pointer justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/90',
        destructive: 'bg-destructive hover:bg-destructive/90',
        outline: 'border border-input bg-background text-foreground shadow-xs hover:bg-foreground/5',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-9 px-4 py-2 text-sm rounded-md',
        sm: 'h-8 px-3 text-xs rounded-md',
        lg: 'h-11 px-8 text-base rounded-md',
        icon: "size-9",
      },
      fullWidth: {
        true: 'w-full',
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  loadingText?: string;
  loadingIcon?: LucideIcon;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      loading = false,
      loadingText,
      loadingIcon = LoaderCircle,
      disabled,
      children,
      fullWidth,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button"
    const isDisabled = disabled || loading;

    return (
      <Comp
        ref={ref}
        type={type}
        data-slot="button"
        className={cn(
          buttonVariants({ variant, size, fullWidth }),
          loading && 'relative',
          className
        )}
        disabled={isDisabled}
        aria-disabled={isDisabled}
        {...props}
      > 
        <div className={cn('w-full flex justify-center items-center ', loading && 'opacity-70' )}>
          {loading && (
            <Icon 
              icon={loadingIcon} 
              animated="spin" 
              className="mr-2" 
              size='sm'
              aria-hidden="true"
            />
          )}
          {loading && loadingText ? loadingText : children}
        </div>
      </Comp>
    )
  }
)

Button.displayName = "Button"

export { Button, buttonVariants }
