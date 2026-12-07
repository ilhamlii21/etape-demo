import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-xs font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out active:scale-[0.98] select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring/40 aria-invalid:ring-status-danger/20 dark:aria-invalid:ring-status-danger/40 aria-invalid:border-status-danger",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-botanical-sm hover:bg-primary/90",
        secondary:
          "border border-border bg-card text-foreground hover:bg-surface-base shadow-xs",
        tertiary:
          "bg-transparent text-primary hover:bg-primary/10",
        destructive:
          "bg-status-danger text-status-danger-foreground border border-status-danger-border hover:bg-destructive hover:text-destructive-foreground shadow-xs",
        outline:
          "border border-border bg-card text-foreground hover:bg-muted shadow-xs",
        ghost: "hover:bg-muted hover:text-foreground",
        link: "text-primary underline-offset-4 hover:underline px-0 py-0 h-auto active:scale-100",
        maroon: "bg-maroon text-white hover:bg-maroon/90 shadow-xs",
      },
      size: {
        default: "min-h-[38px] sm:min-h-[36px] h-9 px-4 py-2 text-xs font-semibold",
        sm: "min-h-[34px] sm:min-h-[30px] h-8.5 rounded-md px-3 text-xs font-semibold",
        lg: "min-h-[44px] sm:min-h-[40px] h-10 rounded-lg px-5 text-sm font-semibold",
        icon: "size-9 sm:size-8 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
