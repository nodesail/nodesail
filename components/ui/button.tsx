"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/app/utils/cn"

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
  {
    variants: {
      variant: {
        default: "text-white",
        secondary: "text-white",
        accent: "text-white",
        outline: "border-2",
        ghost: "",
        destructive: "text-white",
        wave: "text-white relative overflow-hidden group",
        container: "text-white",
        link: "underline-offset-4 hover:underline text-primary",
        gradient: "text-white relative overflow-hidden",
      },
      size: {
        default: "h-10 py-2 px-4 rounded-lg",
        sm: "h-9 px-3 rounded-md text-xs",
        md: "h-10 px-5 rounded-lg",
        lg: "h-12 px-8 rounded-xl text-base",
        xl: "h-14 px-10 rounded-xl text-lg",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    
    // Inline styles based on variant
    let style: React.CSSProperties = {}
    
    if (variant === 'default') {
      style = { backgroundColor: 'rgb(var(--primary))' }
    } else if (variant === 'secondary') {
      style = { backgroundColor: 'rgb(var(--secondary))' }
    } else if (variant === 'accent') {
      style = { backgroundColor: 'rgb(var(--accent))' }
    } else if (variant === 'outline') {
      // Don't set color/border - let className handle it to avoid hydration issues
      style = {}
    } else if (variant === 'ghost') {
      // Don't set color - let className handle it to avoid hydration issues
      style = {}
    } else if (variant === 'destructive') {
      style = { backgroundColor: 'rgb(var(--ship-red))' }
    } else if (variant === 'wave') {
      style = { background: 'linear-gradient(to right, rgb(var(--primary)), rgb(var(--accent)))' }
    } else if (variant === 'container') {
      style = { backgroundColor: 'rgb(var(--container-orange))' }
    } else if (variant === 'link') {
      style = { color: 'rgb(var(--primary))' }
    } else if (variant === 'gradient') {
      style = { 
        background: 'linear-gradient(135deg, rgb(var(--primary)), rgb(var(--accent)))',
        boxShadow: '0 4px 15px -3px rgba(var(--primary), 0.4)'
      }
    }
    
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        style={{ ...style, ...props.style }}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants } 