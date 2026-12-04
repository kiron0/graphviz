"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Kbd } from "@/components/kbd"

export interface SegmentedOption<T extends string> {
  value: T
  label: string
  shortcut?: string
  title?: string
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedOption<T>[]
  value: T
  onChange: (value: T) => void
  label: string
  size?: "sm" | "md" | "lg"
  fill?: boolean
  showShortcuts?: boolean
  className?: string
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  size = "md",
  fill = false,
  showShortcuts = false,
  className,
}: SegmentedControlProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(
        "bg-muted border-border inline-flex shrink-0 items-center gap-0.5 rounded-lg border p-0.5",
        fill && "flex w-full",
        className
      )}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            title={option.title}
            onClick={() => onChange(option.value)}
            className={cn(
              "focus-visible:ring-ring/50 inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-[color,background-color,box-shadow] duration-150 outline-none focus-visible:ring-[3px]",
              size === "sm" && "h-7 px-2.5 text-xs",
              size === "md" && "h-8 px-3 text-sm",
              size === "lg" && "h-10 px-3 text-sm",
              fill && "min-w-0 flex-1 px-1",
              active
                ? "bg-card text-foreground dark:bg-accent shadow-[0_1px_2px_rgb(0_0_0/0.08)] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {option.label}
            {showShortcuts && option.shortcut && (
              <Kbd
                aria-hidden
                className={cn(
                  "h-4 min-w-4 text-[10px]",
                  active && "text-primary border-primary/30"
                )}
              >
                {option.shortcut}
              </Kbd>
            )}
          </button>
        )
      })}
    </div>
  )
}
