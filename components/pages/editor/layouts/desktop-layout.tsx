"use client"

import { GraphActions } from "@/components/pages/editor/graph-actions"
import { GraphCanvas } from "@/components/pages/editor/graph-canvas"
import { GraphRightPanel } from "@/components/pages/editor/graph-right-panel"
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

export function DesktopLayout() {
  return (
    <div className="bg-background flex h-dvh flex-col overflow-hidden">
      <GraphToolbar />
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <aside className="border-border flex w-72 shrink-0 flex-col border-r">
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
        <aside className="border-border flex w-72 shrink-0 flex-col border-l">
          <div className="min-h-0 flex-1 overflow-auto p-4">
            <GraphRightPanel />
          </div>
          <div className="border-border shrink-0 border-t p-4">
            <h2 className="text-muted-foreground mb-3 text-xs font-medium">
              Share and export
            </h2>
            <GraphActions />
          </div>
        </aside>
      </div>
    </div>
  )
}
