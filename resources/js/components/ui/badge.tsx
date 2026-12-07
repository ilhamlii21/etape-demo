import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-[11px] font-medium leading-none w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 tabular-nums transition-colors duration-150 select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
  {
    variants: {
      variant: {
        default:
          "bg-status-success text-status-success-foreground border-status-success-border",
        success:
          "bg-status-success text-status-success-foreground border-status-success-border",
        active:
          "bg-status-success text-status-success-foreground border-status-success-border",
        warning:
          "bg-status-warning text-status-warning-foreground border-status-warning-border",
        danger:
          "bg-status-danger text-status-danger-foreground border-status-danger-border",
        destructive:
          "bg-status-danger text-status-danger-foreground border-status-danger-border",
        neutral:
          "bg-status-neutral text-status-neutral-foreground border-status-neutral-border",
        secondary:
          "bg-status-neutral text-status-neutral-foreground border-status-neutral-border",
        inactive:
          "bg-status-neutral text-status-neutral-foreground border-status-neutral-border",
        outline:
          "border-border bg-transparent text-foreground",
        maroon:
          "bg-maroon/10 text-maroon border-maroon/20",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span"

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
