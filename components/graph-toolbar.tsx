"use client"

import { ThemeSwitcher } from "@/components/theme-switcher"
import { Button } from "@/components/ui/button"
import { useIsDesktop, useIsMobile } from "@/hooks/use-mobile"
import { useGraphStore } from "@/lib/graph-store"
import type { InteractionMode } from "@/lib/graph-types"
import { cn } from "@/lib/utils"

const MODES: { value: InteractionMode; label: string }[] = [
  { value: "force", label: "Force" },
  { value: "draw", label: "Draw" },
  { value: "edit", label: "Edit" },
  { value: "delete", label: "Delete" },
  { value: "config", label: "Config" },
]

const desktopBtnClass =
  "shrink-0 rounded-none text-sm first:rounded-l-md last:rounded-r-md"

export function GraphToolbar() {
  const { direction, indexMode, mode, actions } = useGraphStore()
  const isMobile = useIsMobile()
  const isDesktop = useIsDesktop()

  if (isMobile) {
    return (
      <div className="border-border bg-background flex shrink-0 border-b">
        {MODES.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => actions.setState({ mode: value })}
            className={cn(
              "flex-1 py-2.5 text-xs font-medium transition-colors",
              mode === value
                ? "text-foreground border-primary border-b-2"
                : "text-muted-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div className="border-border bg-background flex shrink-0 flex-wrap items-center justify-between gap-3 border-b px-4 py-2.5">
      <div className="border-border flex shrink-0 overflow-hidden rounded-md border">
        <Button
          variant={direction === "undirected" ? "default" : "ghost"}
          size="default"
          className={cn(
            desktopBtnClass,
            direction !== "undirected" && "border-border border-r"
          )}
          onClick={() => actions.setState({ direction: "undirected" })}
        >
          Undirected
        </Button>
        <Button
          variant={direction === "directed" ? "default" : "ghost"}
          size="default"
          className={desktopBtnClass}
          onClick={() => actions.setState({ direction: "directed" })}
        >
          Directed
        </Button>
      </div>

      <div className="border-border flex shrink-0 overflow-hidden rounded-md border">
        <Button
          variant={indexMode === "0-index" ? "default" : "ghost"}
          size="default"
          className={cn(
            desktopBtnClass,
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
          size="default"
          className={cn(
            desktopBtnClass,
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
          size="default"
          className={desktopBtnClass}
          onClick={() => {
            actions.setState({ indexMode: "custom" })
            actions.updateLabelsForIndexMode()
          }}
        >
          Custom
        </Button>
      </div>

      {isDesktop && (
        <div className="border-border flex shrink-0 overflow-hidden rounded-md border">
          {MODES.map(({ value, label }, i, arr) => (
            <Button
              key={value}
              variant={mode === value ? "default" : "ghost"}
              size="default"
              className={cn(
                desktopBtnClass,
                mode !== value && i < arr.length - 1 && "border-border border-r"
              )}
              onClick={() => actions.setState({ mode: value })}
            >
              {label}
            </Button>
          ))}
        </div>
      )}

      <ThemeSwitcher />
    </div>
  )
}
