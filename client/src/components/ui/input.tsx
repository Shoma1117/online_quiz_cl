import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        // Base styles - NEON NOIR dark theme
        "h-9 w-full min-w-0 rounded-md px-3 py-1 text-base md:text-sm",
        "bg-bg-surface/50 border border-white/10 text-text-primary",
        "placeholder:text-text-muted",
        "selection:bg-primary selection:text-primary-foreground",
        // Transitions
        "transition-all duration-200 outline-none",
        // Focus state - neon cyan glow
        "focus-visible:border-neon-cyan focus-visible:ring-2 focus-visible:ring-neon-cyan/20",
        "focus-visible:shadow-[0_0_10px_var(--glow-cyan)]",
        // Invalid state - magenta
        "aria-invalid:border-neon-magenta aria-invalid:ring-neon-magenta/20",
        "aria-invalid:shadow-[0_0_10px_var(--glow-magenta)]",
        // File input styles
        "file:text-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium",
        // Disabled state
        "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Input }
