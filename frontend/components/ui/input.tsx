import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground placeholder:text-spruce-mist/60 selection:bg-verdant-300 selection:text-spruce-900 border-charcoal-100 flex h-10 w-full min-w-0 rounded-[2px] border bg-pure-white px-3.5 py-2 text-sm text-spruce-900 shadow-none transition-all outline-none font-[475]",
        "focus-visible:border-spruce-700 focus-visible:shadow-[0_0_0_4px_#abffae]",
        "aria-invalid:border-zest-700 aria-invalid:shadow-[0_0_0_4px_rgba(134,61,28,0.15)]",
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Input }
