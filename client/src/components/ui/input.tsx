import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "file:text-foreground selection:bg-primary selection:text-primary-foreground h-9 w-full min-w-0 rounded-md border px-3 py-1 text-base shadow-xs outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        // NEON NOIR styling
        "bg-bg-surface border-white/10 text-text-primary placeholder:text-text-muted",
        // Focus state with neon cyan glow
        "focus:border-neon-cyan focus:ring-2 focus:ring-neon-cyan/20 focus:shadow-[0_0_10px_var(--glow-cyan)]",
        // Transition for smooth effects
        "transition-all duration-200",
        // Invalid state
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Input }
