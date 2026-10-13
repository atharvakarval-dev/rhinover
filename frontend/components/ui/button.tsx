import * as React from "react"

import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { LoaderCircle, type LucideIcon } from 'lucide-react';

import { Icon } from '@/components/common/icon';
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  'inline-flex items-center cursor-pointer justify-center transition-all duration-200 font-[475] tracking-[0.012em] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 select-none',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-[#062428] hover:shadow-[0_0_0_4px_rgba(11,54,59,0.18)] focus-visible:shadow-[0_0_0_4px_#abffae]',
        verdant: 'bg-[#abffae] text-[#032125] font-medium hover:bg-[#99f89d] hover:shadow-[0_0_0_4px_#abffae] focus-visible:shadow-[0_0_0_4px_#abffae]',
        destructive: 'bg-[#863d1c] text-white hover:bg-[#723214] hover:shadow-[0_0_0_4px_rgba(134,61,28,0.2)] focus-visible:shadow-[0_0_0_4px_rgba(134,61,28,0.3)]',
        outline: 'border border-[#0b363b]/35 bg-transparent text-[#032125] hover:bg-[#032125]/5 hover:border-[#0b363b] hover:shadow-[0_0_0_4px_rgba(3,33,37,0.06)] focus-visible:shadow-[0_0_0_4px_#abffae]',
        ghost: 'text-[#032125] hover:bg-[#032125]/5 hover:text-[#032125]',
        link: 'text-[#032125] underline-offset-4 hover:underline hover:text-[#0b363b]',
      },
      size: {
        default: 'h-9 px-5 py-2 text-sm rounded-full',
        sm: 'h-8 px-3.5 text-xs rounded-full',
        lg: 'h-11 px-7 text-base rounded-full',
        icon: 'size-9 rounded-full',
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
        <div className={cn('w-full flex justify-center items-center gap-1.5', loading && 'opacity-70' )}>
          {loading && (
            <Icon
              icon={loadingIcon}
              animated="spin"
              className="mr-1.5"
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
