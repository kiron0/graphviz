"use client"

import * as React from "react"
import Link from "next/link"
import {
  DEFAULT_CONFIG,
  EDITOR_DIRECTIONS,
  EDITOR_INDEX_MODES,
  EDITOR_MODES,
  GRAPH_RESET_DIALOG,
  useGraphStore,
} from "@/utils"
import { PanelRight, Redo2, RotateCcw, Undo2 } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { AlertDialogHelper } from "@/components/alert-dialog-helper"
import { Logo } from "@/components/logo"
import { GraphSearchControls } from "@/components/pages/editor/graph-search-controls"
import { ShortcutHelpDialog } from "@/components/pages/editor/shortcut-help-dialog"
import { SegmentedControl } from "@/components/segmented-control"
import { ThemeSwitcher } from "@/components/theme-switcher"

export function useResetDisabled() {
  const { nodes, edges, config, customLabels } = useGraphStore()

  const isDefaultConfig =
    config.nodeRadius === DEFAULT_CONFIG.nodeRadius &&
    config.edgeIdealLength === DEFAULT_CONFIG.edgeIdealLength &&
    config.nodeBackground === DEFAULT_CONFIG.nodeBackground &&
    config.nodeColor === DEFAULT_CONFIG.nodeColor &&
    config.edgeColor === DEFAULT_CONFIG.edgeColor &&
    config.labelColor === DEFAULT_CONFIG.labelColor

  return (
    nodes.length === 0 &&
    edges.length === 0 &&
    Object.keys(customLabels).length === 0 &&
    isDefaultConfig
  )
}

export function DirectionControl({
  fill = false,
  size,
}: {
  fill?: boolean
  size?: "sm" | "md" | "lg"
}) {
  const { direction, actions } = useGraphStore()
  return (
    <SegmentedControl
      label="Edge direction"
      options={EDITOR_DIRECTIONS}
      value={direction}
      onChange={(value) => actions.setState({ direction: value })}
      fill={fill}
      size={size ?? (fill ? "lg" : "md")}
    />
  )
}

export function IndexControl({
  fill = false,
  size,
}: {
  fill?: boolean
  size?: "sm" | "md" | "lg"
}) {
  const { indexMode, actions } = useGraphStore()
  return (
    <SegmentedControl
      label="Node labels"
      options={EDITOR_INDEX_MODES}
      value={indexMode}
      onChange={(value) => {
        actions.setState({ indexMode: value })
        actions.updateLabelsForIndexMode()
      }}
      fill={fill}
      size={size ?? (fill ? "lg" : "md")}
    />
  )
}

export function ModeControl({
  fill = false,
  showShortcuts = false,
}: {
  fill?: boolean
  showShortcuts?: boolean
}) {
  const { mode, actions } = useGraphStore()
  return (
    <SegmentedControl
      label="Canvas mode"
      options={EDITOR_MODES.map((m) => ({
        ...m,
        title: `${m.label} mode (${m.shortcut})`,
      }))}
      value={mode}
      onChange={(value) => actions.setState({ mode: value })}
      fill={fill}
      size={fill ? "lg" : "md"}
      showShortcuts={showShortcuts}
    />
  )
}

export function HistoryControls({ className }: { className?: string }) {
  const { actions } = useGraphStore()
  const isResetDisabled = useResetDisabled()

  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => actions.undo()}
        disabled={!actions.canUndo()}
        aria-label="Undo"
        title="Undo (Ctrl/Cmd + Z)"
      >
        <Undo2 />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => actions.redo()}
        disabled={!actions.canRedo()}
        aria-label="Redo"
        title="Redo (Shift + Ctrl/Cmd + Z)"
      >
        <Redo2 />
      </Button>
      <AlertDialogHelper
        title={GRAPH_RESET_DIALOG.title}
        description={GRAPH_RESET_DIALOG.description}
        func={() => actions.clearGraph()}
        disabled={isResetDisabled}
        trigger={
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={isResetDisabled}
            aria-label="Reset graph"
            title="Reset graph"
          >
            <RotateCcw />
          </Button>
        }
      />
    </div>
  )
}

function Divider() {
  return <span aria-hidden className="bg-border mx-1 h-5 w-px shrink-0" />
}

export function GraphToolbar({
  variant = "desktop",
  onOpenPanel,
}: {
  variant?: "desktop" | "tablet"
  onOpenPanel?: () => void
}) {
  const isDesktop = variant === "desktop"

  return (
    <header className="border-border bg-background flex h-14 shrink-0 items-center gap-3 border-b px-3">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <Link
          href="/"
          aria-label="GraphViz home"
          className="hover:bg-accent focus-visible:ring-ring/50 flex h-8 items-center rounded-md px-1.5 transition-colors outline-none focus-visible:ring-[3px]"
        >
          <Logo showName={isDesktop} />
        </Link>
        {!isDesktop && (
          <>
            <Divider />
            <ModeControl />
          </>
        )}
      </div>

      {isDesktop && <ModeControl showShortcuts />}

      <div
        className={cn(
          "flex items-center justify-end gap-1",
          isDesktop ? "min-w-0 flex-1" : "shrink-0"
        )}
      >
        {isDesktop && <GraphSearchControls inputWidthClassName="w-56" />}
        {isDesktop && <Divider />}
        <HistoryControls />
        <Divider />
        <ShortcutHelpDialog compact />
        <ThemeSwitcher />
        {!isDesktop && onOpenPanel && (
          <Button
            variant="secondary"
            size="sm"
            className="ml-1"
            onClick={onOpenPanel}
          >
            <PanelRight />
            Panel
          </Button>
        )}
      </div>
    </header>
  )
}
