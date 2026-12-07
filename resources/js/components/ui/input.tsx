import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "border-border bg-card text-foreground placeholder:text-muted-foreground tabular-nums flex h-9 min-h-[38px] sm:min-h-[36px] w-full min-w-0 rounded-lg border px-3 py-1.5 text-xs sm:text-sm transition-[color,box-shadow,border-color] duration-150 ease-out outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-xs sm:file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        "focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary/30",
        "aria-invalid:ring-status-danger/20 dark:aria-invalid:ring-status-danger/40 aria-invalid:border-status-danger",
        className
      )}
      {...props}
    />
  )
}

export { Input }
