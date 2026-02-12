import * as React from "react"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={`flex h-10 w-full rounded-md border border-[rgba(var(--primary),0.2)] bg-transparent px-3 py-2 text-sm placeholder:text-[rgba(var(--deep-sea),0.5)] dark:placeholder:text-[rgba(var(--cloud-white),0.5)] focus:outline-none focus:ring-2 focus:ring-[rgba(var(--primary),0.3)] disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input } 