"use client"

import * as React from "react"
import { useTheme } from "next-themes"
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

function resolveDisplayHex(value: string, resolvedTheme?: string) {
  if (typeof window === "undefined") {
    return resolvedTheme === "dark" ? "#ffffff" : "#000000"
  }

  let resolved = value || "#000000"

  if (resolved.startsWith("var(")) {
    const varName = resolved.match(/var\(([^)]+)\)/)?.[1]
    if (varName) {
      resolved =
        getComputedStyle(document.documentElement)
          .getPropertyValue(varName)
          .trim() || resolved
    }
  }

  const canvas = document.createElement("canvas")
  canvas.width = 1
  canvas.height = 1
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return "#000000"

  ctx.fillStyle = "#000000"
  ctx.fillStyle = resolved
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  const toHex = (n: number) => n.toString(16).padStart(2, "0")
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

function ColorPicker({
  value = "#ffffff",
  onChange,
  disabled = false,
  className,
}: ColorPickerProps) {
  const [open, setOpen] = React.useState(false)
  const { resolvedTheme } = useTheme()

  const resolvedHex = React.useMemo(
    () => resolveDisplayHex(value, resolvedTheme),
    [value, resolvedTheme]
  )

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "focus-visible:ring-ring/50 border-input bg-card hover:bg-accent relative inline-flex h-8 w-[106px] items-center gap-2 rounded-md border pr-2 pl-1.5 transition-colors outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          disabled={disabled}
          aria-label={`Select color, current color is ${value}`}
        >
          <span
            className="border-border size-5 shrink-0 rounded-[4px] border"
            style={{ backgroundColor: value }}
          />
          <span className="text-foreground truncate font-mono text-xs">
            {resolvedHex}
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-fit p-3">
        <div className="flex flex-col gap-3">
          <HexColorPicker
            color={resolvedHex}
            onChange={(newColor) => {
              if (newColor.toLowerCase() === resolvedHex.toLowerCase()) return
              onChange?.(newColor)
            }}
          />
          <div className="text-muted-foreground text-center font-mono text-xs">
            {resolvedHex}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

ColorPicker.displayName = "ColorPicker"

export { ColorPicker }
