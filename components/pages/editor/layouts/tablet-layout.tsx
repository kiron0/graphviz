"use client"

import { TABLET_SHEET_COPY } from "@/utils"

import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { GraphActions } from "@/components/pages/editor/graph-actions"
import { GraphCanvas } from "@/components/pages/editor/graph-canvas"
import { GraphRightPanel } from "@/components/pages/editor/graph-right-panel"
import { GraphSearchControls } from "@/components/pages/editor/graph-search-controls"
import { GraphTextEditor } from "@/components/pages/editor/graph-text-editor"
import {
  DirectionControl,
  GraphToolbar,
  IndexControl,
} from "@/components/pages/editor/graph-toolbar"
import {
  EdgeListPanel,
  FieldGroup,
} from "@/components/pages/editor/layouts/panel-section"

export function TabletLayout({
  rightOpen,
  setRightOpen,
}: {
  rightOpen: boolean
  setRightOpen: (v: boolean) => void
}) {
  return (
    <div className="bg-background flex h-dvh flex-col overflow-hidden">
      <GraphToolbar variant="tablet" onOpenPanel={() => setRightOpen(true)} />
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside className="border-border flex w-64 shrink-0 flex-col border-r">
          <EdgeListPanel>
            <FieldGroup label="Edges">
              <DirectionControl fill size="sm" />
            </FieldGroup>
            <FieldGroup label="Node labels">
              <IndexControl fill size="sm" />
            </FieldGroup>
            <div className="min-h-0 flex-1">
              <GraphTextEditor />
            </div>
          </EdgeListPanel>
        </aside>
        <main className="bg-card bg-dot-grid relative min-w-0 flex-1">
          <GraphCanvas />
        </main>
      </div>
      <Sheet open={rightOpen} onOpenChange={setRightOpen}>
        <SheetContent className="w-[22rem] sm:max-w-[22rem]">
          <SheetHeader>
            <SheetTitle>{TABLET_SHEET_COPY.title}</SheetTitle>
            <SheetDescription>{TABLET_SHEET_COPY.description}</SheetDescription>
          </SheetHeader>
          <ScrollArea className="min-h-0 flex-1">
            <div className="flex flex-col gap-6 px-4 pb-6">
              <FieldGroup label="Search">
                <GraphSearchControls />
              </FieldGroup>
              <div className="border-border border-t pt-6">
                <GraphRightPanel />
              </div>
              <FieldGroup
                label="Share and export"
                className="border-border border-t pt-6"
              >
                <GraphActions />
              </FieldGroup>
            </div>
          </ScrollArea>
        </SheetContent>
      </Sheet>
    </div>
  )
}
