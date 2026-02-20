"use client"

import Link from "next/link"
import { Home, HouseHeart, Redo2, Trash2, Undo2 } from "lucide-react"

import { useGraphStore } from "@/lib/graph-store"
import type { InteractionMode } from "@/lib/graph-types"
import { DEFAULT_CONFIG } from "@/lib/graph-types"
import { cn } from "@/lib/utils"
import { useIsDesktop, useIsMobile } from "@/hooks/use-mobile"
import { Button, buttonVariants } from "@/components/ui/button"
import { AlertDialogHelper } from "@/components/alert-dialog-helper"
import { GraphSearchControls } from "@/components/pages/editor/graph-search-controls"
import { ShortcutHelpDialog } from "@/components/pages/editor/shortcut-help-dialog"
import { ThemeSwitcher } from "@/components/theme-switcher"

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
  const {
    direction,
    indexMode,
    mode,
    nodes,
    edges,
    config,
    customLabels,
    actions,
  } = useGraphStore()
  const isMobile = useIsMobile()
  const isDesktop = useIsDesktop()
  const canUndo = actions.canUndo()
  const canRedo = actions.canRedo()
  const isDefaultConfig =
    config.nodeRadius === DEFAULT_CONFIG.nodeRadius &&
    config.edgeIdealLength === DEFAULT_CONFIG.edgeIdealLength &&
    config.nodeBackground === DEFAULT_CONFIG.nodeBackground &&
    config.nodeColor === DEFAULT_CONFIG.nodeColor &&
    config.edgeColor === DEFAULT_CONFIG.edgeColor &&
    config.labelColor === DEFAULT_CONFIG.labelColor
  const isResetDisabled =
    nodes.length === 0 &&
    edges.length === 0 &&
    Object.keys(customLabels).length === 0 &&
    isDefaultConfig
  const indexControls = (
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
  )

  if (isMobile) {
    return (
      <div className="border-border bg-background flex shrink-0 items-center justify-between gap-2 border-b px-2">
        <Button
          asChild
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          aria-label="Back to home"
        >
          <Link href="/">
            <Home className="h-4 w-4" />
          </Link>
        </Button>
        <div className="border-border flex flex-1 overflow-hidden rounded-md border">
          {MODES.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => actions.setState({ mode: value })}
              className={cn(
                "focus-visible:ring-primary flex-1 py-2.5 text-xs font-medium transition-colors outline-none focus-visible:ring-2",
                mode === value
                  ? "text-foreground border-primary border-b-2"
                  : "text-muted-foreground"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "border-border bg-background shrink-0 gap-3 border-b px-4 py-2.5",
        isDesktop
          ? "grid grid-cols-[1fr_auto_1fr] items-center"
          : "flex flex-wrap items-center justify-between"
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <Link
          href="/"
          className={buttonVariants({ variant: "secondary", size: "icon" })}
        >
          <HouseHeart className="h-4 w-4" />
        </Link>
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
        {indexControls}
      </div>
      {isDesktop && (
        <div className="justify-self-center">
          <div className="border-border flex shrink-0 overflow-hidden rounded-md border">
            {MODES.map(({ value, label }, i, arr) => (
              <Button
                key={value}
                variant={mode === value ? "default" : "ghost"}
                size="default"
                className={cn(
                  desktopBtnClass,
                  mode !== value &&
                    i < arr.length - 1 &&
                    "border-border border-r"
                )}
                onClick={() => actions.setState({ mode: value })}
              >
                {label}
              </Button>
            ))}
          </div>
        </div>
      )}
      <div className={cn("flex items-center gap-2", isDesktop ? "justify-self-end" : "ml-auto")}>
        {isDesktop && <GraphSearchControls className="shrink-0" />}
        <div className="border-border flex shrink-0 overflow-hidden rounded-md border">
          <Button
            variant="ghost"
            size="default"
            className={cn(desktopBtnClass, "border-border border-r")}
            onClick={() => actions.undo()}
            disabled={!canUndo}
          >
            <Undo2 className="h-4 w-4" />
            Undo
          </Button>
          <Button
            variant="ghost"
            size="default"
            className={cn(desktopBtnClass, "border-border border-r")}
            onClick={() => actions.redo()}
            disabled={!canRedo}
          >
            <Redo2 className="h-4 w-4" />
            Redo
          </Button>
          <AlertDialogHelper
            title="Reset graph?"
            description="This will clear nodes, edges, labels, and restore default config."
            func={() => actions.clearGraph()}
            disabled={isResetDisabled}
            className="h-full"
            trigger={
              <Button
                variant="ghost"
                size="default"
                className={desktopBtnClass}
                disabled={isResetDisabled}
              >
                <Trash2 className="h-4 w-4" />
                Reset
              </Button>
            }
          />
        </div>
        <ShortcutHelpDialog compact />
        <ThemeSwitcher />
      </div>
    </div>
  )
}
