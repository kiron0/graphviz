"use client"

import * as React from "react"
import Link from "next/link"
import { MOBILE_DIALOG_COPY } from "@/utils"
import {
  Download,
  ListOrdered,
  Settings2,
  SlidersHorizontal,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { DialogHelper } from "@/components/dialog-helper"
import { LogoMark } from "@/components/logo"
import { GraphActions } from "@/components/pages/editor/graph-actions"
import { GraphCanvas } from "@/components/pages/editor/graph-canvas"
import { GraphRightPanel } from "@/components/pages/editor/graph-right-panel"
import { GraphSearchControls } from "@/components/pages/editor/graph-search-controls"
import { GraphTextEditor } from "@/components/pages/editor/graph-text-editor"
import {
  DirectionControl,
  HistoryControls,
  IndexControl,
  ModeControl,
} from "@/components/pages/editor/graph-toolbar"
import { FieldGroup } from "@/components/pages/editor/layouts/panel-section"
import { ShortcutHelpDialog } from "@/components/pages/editor/shortcut-help-dialog"
import { ThemeSwitcher } from "@/components/theme-switcher"

function DockButton({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <Button
      variant="ghost"
      size="icon-lg"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="[&_svg:not([class*='size-'])]:size-5"
    >
      {children}
    </Button>
  )
}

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
  const [optionsOpen, setOptionsOpen] = React.useState(false)

  return (
    <div className="bg-background flex h-dvh flex-col">
      <div className="bg-card bg-dot-grid relative min-h-0 flex-1 overflow-hidden">
        <main className="h-full w-full">
          <GraphCanvas />
        </main>
        <div className="border-border bg-popover/95 absolute bottom-[max(12px,env(safe-area-inset-bottom))] left-1/2 z-40 flex -translate-x-1/2 items-center gap-0.5 rounded-xl border p-1 shadow-[0_8px_24px_rgb(0_0_0/0.08)] backdrop-blur-sm">
          <Link
            href="/"
            aria-label="GraphViz home"
            className="hover:bg-accent flex size-10 items-center justify-center rounded-md transition-colors"
          >
            <LogoMark />
          </Link>
          <span aria-hidden className="bg-border mx-0.5 h-5 w-px" />
          <DockButton label="Edge list" onClick={() => setLeftOpen(true)}>
            <ListOrdered />
          </DockButton>
          <DockButton label="Mode and style" onClick={() => setRightOpen(true)}>
            <SlidersHorizontal />
          </DockButton>
          <DockButton
            label="Graph options"
            onClick={() => setOptionsOpen(true)}
          >
            <Settings2 />
          </DockButton>
          <DockButton
            label="Share and export"
            onClick={() => setActionsOpen(true)}
          >
            <Download />
          </DockButton>
          <span aria-hidden className="bg-border mx-0.5 h-5 w-px" />
          <ThemeSwitcher />
        </div>
      </div>
      <DialogHelper
        title={MOBILE_DIALOG_COPY.options.title}
        description={MOBILE_DIALOG_COPY.options.description}
        open={optionsOpen}
        setOpen={setOptionsOpen}
      >
        <div className="flex flex-col gap-5 pb-2">
          <FieldGroup label="Edge direction">
            <DirectionControl fill />
          </FieldGroup>
          <FieldGroup label="Node labels">
            <IndexControl fill />
          </FieldGroup>
          <FieldGroup label="Search">
            <GraphSearchControls />
          </FieldGroup>
          <div className="border-border flex items-center justify-between border-t pt-4">
            <HistoryControls />
            <ShortcutHelpDialog />
          </div>
        </div>
      </DialogHelper>
      <DialogHelper
        title={MOBILE_DIALOG_COPY.textEditor.title}
        description={MOBILE_DIALOG_COPY.textEditor.description}
        open={leftOpen}
        setOpen={setLeftOpen}
      >
        <div className="h-[min(60dvh,28rem)]">
          <GraphTextEditor />
        </div>
      </DialogHelper>
      <DialogHelper
        title={MOBILE_DIALOG_COPY.modeConfig.title}
        description={MOBILE_DIALOG_COPY.modeConfig.description}
        open={rightOpen}
        setOpen={setRightOpen}
      >
        <div className="-mx-2 flex max-h-[65dvh] flex-col gap-5 overflow-x-hidden overflow-y-auto px-2 pb-2">
          <ModeControl fill />
          <GraphRightPanel />
        </div>
      </DialogHelper>
      <DialogHelper
        title={MOBILE_DIALOG_COPY.export.title}
        description={MOBILE_DIALOG_COPY.export.description}
        open={actionsOpen}
        setOpen={setActionsOpen}
      >
        <GraphActions />
      </DialogHelper>
    </div>
  )
}
