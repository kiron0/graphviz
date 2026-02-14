"use client"

import * as React from "react"
import { HexColorPicker } from "react-colorful"

import { cn } from "@/lib/utils"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

interface ColorPickerProps {
  value?: string
  onChange?: (value: string) => void
  disabled?: boolean
  className?: string
}

function ColorPicker({
  value = "#ffffff",
  onChange,
  disabled = false,
  className,
}: ColorPickerProps) {
  const [open, setOpen] = React.useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "focus-visible:ring-ring bg-background relative inline-flex h-9 min-w-24 cursor-pointer items-center gap-2 rounded-md border px-2 font-mono text-[11px] uppercase focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          disabled={disabled}
          aria-label={`Select color, current color is ${value}`}
        >
          <span
            className="h-5 w-5 rounded border"
            style={{ backgroundColor: value }}
          />
          <span className="text-foreground truncate font-semibold">
            {value}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-fit p-3">
        <div className="flex flex-col gap-2">
          <HexColorPicker
            color={value}
            onChange={(newColor) => onChange?.(newColor)}
            aria-disabled={disabled}
          />
          <div className="text-muted-foreground text-center font-mono text-xs uppercase">
            {value}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

ColorPicker.displayName = "ColorPicker"

export { ColorPicker }
