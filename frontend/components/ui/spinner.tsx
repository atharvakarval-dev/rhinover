import { LoaderIcon } from "lucide-react"

import { cn } from "@/lib/utils"

interface SpinnerProps
  extends React.ComponentProps<"svg"> {
  variant?: 'center' | 'default'
}

function Spinner({ className, variant = 'default', ...props }: SpinnerProps) {
  
  if(variant === 'center') {
    return (
      <div className="w-full h-full flex justify-center items-center">
        <LoaderIcon
          role="status"
          aria-label="Loading"
          className={cn("size-4 animate-spin", className)}
          {...props}
        />  
      </div>
    );
  }

  return (
    <LoaderIcon
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }
