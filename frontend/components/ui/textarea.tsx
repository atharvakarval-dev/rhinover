import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "border-charcoal-100 placeholder:text-spruce-mist/60 bg-pure-white text-spruce-900 flex field-sizing-content min-h-20 w-full rounded-[2px] border px-3.5 py-2.5 text-sm shadow-none transition-all outline-none font-[475]",
        "focus-visible:border-spruce-700 focus-visible:shadow-[0_0_0_4px_#abffae]",
        "aria-invalid:border-zest-700 aria-invalid:shadow-[0_0_0_4px_rgba(134,61,28,0.15)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
