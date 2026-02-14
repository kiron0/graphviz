"use client"

import { ThemeSwitcher } from "@/components/theme-switcher"
import { Button } from "@/components/ui/button"
import { useIsMobile } from "@/hooks/use-mobile"
import { useGraphStore } from "@/lib/graph-store"
import { cn } from "@/lib/utils"

const btnClass =
  "min-h-[44px] shrink-0 rounded-none text-xs first:rounded-l-md last:rounded-r-md md:min-h-0 md:text-sm"

export function GraphToolbar() {
  const { direction, indexMode, mode, actions } = useGraphStore()
  const isMobile = useIsMobile()
  const btnSize = isMobile ? "sm" : "default"

  return (
    <div className="border-border bg-background flex items-center gap-2 overflow-x-auto border-b px-3 py-2 md:flex-wrap md:justify-between md:gap-3 md:px-4 md:py-2.5">
      <div className="border-border flex shrink-0 overflow-hidden rounded-md border">
        <Button
          variant={direction === "undirected" ? "default" : "ghost"}
          size={btnSize}
          className={cn(
            btnClass,
            direction !== "undirected" && "border-border border-r"
          )}
          onClick={() => actions.setState({ direction: "undirected" })}
        >
          Undirected
        </Button>
        <Button
          variant={direction === "directed" ? "default" : "ghost"}
          size={btnSize}
          className={btnClass}
          onClick={() => actions.setState({ direction: "directed" })}
        >
          Directed
        </Button>
      </div>

      <div className="border-border flex shrink-0 overflow-hidden rounded-md border">
        <Button
          variant={indexMode === "0-index" ? "default" : "ghost"}
          size={btnSize}
          className={cn(
            btnClass,
            indexMode !== "0-index" && "border-border border-r"
          )}
          onClick={() => {
            actions.setState({ indexMode: "0-index" })
            actions.updateLabelsForIndexMode()
          }}
        >
          0-idx
        </Button>
        <Button
          variant={indexMode === "1-index" ? "default" : "ghost"}
          size={btnSize}
          className={cn(
            btnClass,
            indexMode !== "1-index" && "border-border border-r"
          )}
          onClick={() => {
            actions.setState({ indexMode: "1-index" })
            actions.updateLabelsForIndexMode()
          }}
        >
          1-idx
        </Button>
        <Button
          variant={indexMode === "custom" ? "default" : "ghost"}
          size={btnSize}
          className={btnClass}
          onClick={() => {
            actions.setState({ indexMode: "custom" })
            actions.updateLabelsForIndexMode()
          }}
        >
          Custom
        </Button>
      </div>

      <div className="border-border flex shrink-0 overflow-hidden rounded-md border">
        {(
          [
            { value: "force" as const, label: "Force" },
            { value: "draw" as const, label: "Draw" },
            { value: "edit" as const, label: "Edit" },
            { value: "delete" as const, label: "Delete" },
            { value: "config" as const, label: "Config" },
          ] as const
        ).map(({ value, label }, i, arr) => (
          <Button
            key={value}
            variant={mode === value ? "default" : "ghost"}
            size={btnSize}
            className={cn(
              btnClass,
              mode !== value && i < arr.length - 1 && "border-border border-r"
            )}
            onClick={() => actions.setState({ mode: value })}
          >
            {label}
          </Button>
        ))}
      </div>

      <ThemeSwitcher />
    </div>
  )
}
