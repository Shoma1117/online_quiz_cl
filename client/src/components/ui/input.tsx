import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        // Base styles
        "h-9 w-full min-w-0 rounded-md px-3 py-1 text-base md:text-sm",
        // NEON NOIR dark theme styles
        "bg-bg-surface border border-white/10 text-text-primary",
        "placeholder:text-text-muted",
        // Focus styles with neon cyan glow
        "focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/20",
        "focus:shadow-[0_0_10px_var(--glow-cyan)]",
        // Transition and outline
        "transition-all duration-200 outline-none",
        // File input styles
        "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground",
        // Selection styles
        "selection:bg-primary selection:text-primary-foreground",
        // Disabled styles
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        // Invalid state
        "aria-invalid:ring-destructive/20 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Input }
