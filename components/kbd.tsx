import * as React from "react"

import { cn } from "@/lib/utils"

export function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "border-border bg-card text-muted-foreground inline-flex h-5 min-w-5 items-center justify-center rounded-[4px] border px-1 font-mono text-[11px] leading-none font-medium shadow-[0_1px_0_var(--border)]",
        className
      )}
      {...props}
    />
  )
}
