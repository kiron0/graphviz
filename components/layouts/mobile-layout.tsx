"use client"

import * as React from "react"
import { Code2, Download, Settings, SlidersHorizontal } from "lucide-react"

import { useGraphStore } from "@/lib/graph-store"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { DialogHelper } from "@/components/dialog-helper"
import { GraphActions } from "@/components/graph-actions"
import { GraphCanvas } from "@/components/graph-canvas"
import { GraphRightPanel } from "@/components/graph-right-panel"
import { GraphTextEditor } from "@/components/graph-text-editor"
import { ThemeSwitcher } from "@/components/theme-switcher"

export function MobileLayout({
  leftOpen,
  setLeftOpen,
  rightOpen,
  setRightOpen,
  actionsOpen,
  setActionsOpen,
}: {
  leftOpen: boolean
  setLeftOpen: (v: boolean) => void
  rightOpen: boolean
  setRightOpen: (v: boolean) => void
  actionsOpen: boolean
  setActionsOpen: (v: boolean) => void
}) {
  const { direction, indexMode, mode, actions } = useGraphStore()
  const [optionsOpen, setOptionsOpen] = React.useState(false)

  return (
    <div className="bg-background flex h-dvh flex-col">
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div className="h-full w-full">
          <GraphCanvas />
        </div>
        <div className="border-border bg-background/90 absolute bottom-3 left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border px-3 py-1.5 shadow-lg backdrop-blur-sm">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={() => setOptionsOpen(true)}
            aria-label="Graph options"
          >
            <Settings className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={() => setLeftOpen(true)}
            aria-label="Open text editor"
          >
            <Code2 className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={() => setRightOpen(true)}
            aria-label="Open config"
          >
            <SlidersHorizontal className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10"
            onClick={() => setActionsOpen(true)}
            aria-label="Export actions"
          >
            <Download className="h-5 w-5" />
          </Button>
          <ThemeSwitcher />
        </div>
      </div>
      <DialogHelper
        title="Graph Options"
        description="Direction and index settings"
        open={optionsOpen}
        setOpen={setOptionsOpen}
      >
        <div className="mt-4 space-y-4 pb-4">
          <div className="space-y-2">
            <div className="text-sm font-medium">Direction</div>
            <div className="border-border flex overflow-hidden rounded-lg border">
              <button
                onClick={() => actions.setState({ direction: "undirected" })}
                className={cn(
                  "flex-1 py-2.5 text-sm font-medium transition-colors",
                  direction === "undirected"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground"
                )}
              >
                Undirected
              </button>
              <button
                onClick={() => actions.setState({ direction: "directed" })}
                className={cn(
                  "border-border flex-1 border-l py-2.5 text-sm font-medium transition-colors",
                  direction === "directed"
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground"
                )}
              >
                Directed
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-sm font-medium">Index Mode</div>
            <div className="border-border flex overflow-hidden rounded-lg border">
              {(
                [
                  { value: "0-index" as const, label: "0-index" },
                  { value: "1-index" as const, label: "1-index" },
                  { value: "custom" as const, label: "Custom" },
                ] as const
              ).map(({ value, label }, i) => (
                <button
                  key={value}
                  onClick={() => {
                    actions.setState({ indexMode: value })
                    actions.updateLabelsForIndexMode()
                  }}
                  className={cn(
                    "flex-1 py-2.5 text-sm font-medium transition-colors",
                    i > 0 && "border-border border-l",
                    indexMode === value
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </DialogHelper>
      <DialogHelper
        title="Text Editor"
        description="Edit graph structure as text"
        open={leftOpen}
        setOpen={setLeftOpen}
      >
        <GraphTextEditor />
      </DialogHelper>
      <DialogHelper
        title="Mode & Config"
        description="Switch modes and adjust settings"
        open={rightOpen}
        setOpen={setRightOpen}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="text-sm font-medium">Mode</div>
            <div className="border-border flex overflow-hidden rounded-lg border">
              {(
                [
                  { value: "force" as const, label: "Force" },
                  { value: "draw" as const, label: "Draw" },
                  { value: "edit" as const, label: "Edit" },
                  { value: "delete" as const, label: "Delete" },
                  { value: "config" as const, label: "Config" },
                ] as const
              ).map(({ value, label }, i) => (
                <button
                  key={value}
                  onClick={() => actions.setState({ mode: value })}
                  className={cn(
                    "flex-1 py-2.5 text-sm font-medium transition-colors",
                    i > 0 && "border-border border-l",
                    mode === value
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <GraphRightPanel />
        </div>
      </DialogHelper>
      <DialogHelper
        title="Export"
        description="Download or generate graph output"
        open={actionsOpen}
        setOpen={setActionsOpen}
      >
        <GraphActions />
      </DialogHelper>
    </div>
  )
}
