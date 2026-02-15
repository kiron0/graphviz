"use client"

import { CircleHelp } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DialogHelper } from "@/components/dialog-helper"

function Key({ children }: { children: string }) {
  return (
    <kbd className="bg-muted text-foreground rounded border px-1.5 py-0.5 font-mono text-[11px]">
      {children}
    </kbd>
  )
}

export function ShortcutHelpDialog({
  compact = false,
}: {
  compact?: boolean
}) {
  return (
    <DialogHelper
      title="Shortcuts & Interactions"
      description="Available keyboard shortcuts and interaction tips."
      trigger={
        compact ? (
          <Button variant="ghost" size="icon" aria-label="Show shortcuts help">
            <CircleHelp className="h-5 w-5" />
          </Button>
        ) : (
          <Button variant="secondary" size="default" className="gap-2">
            <CircleHelp className="h-4 w-4" />
            Help
          </Button>
        )
      }
      className="max-w-2xl"
    >
      <div className="grid gap-4 text-sm sm:grid-cols-2">
        <div className="space-y-2">
          <div className="font-medium">Keyboard</div>
          <div className="space-y-1">
            <div>
              <Key>Ctrl/Cmd + Z</Key> Undo
            </div>
            <div>
              <Key>Shift + Ctrl/Cmd + Z</Key> Redo
            </div>
            <div>
              <Key>Enter</Key> Confirm label edit
            </div>
            <div>
              <Key>Esc</Key> Cancel label edit
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-medium">Modes</div>
          <div className="space-y-1">
            <div>
              <Key>V</Key> Force
            </div>
            <div>
              <Key>D</Key> Draw
            </div>
            <div>
              <Key>E</Key> Edit
            </div>
            <div>
              <Key>X</Key> Delete
            </div>
            <div>
              <Key>C</Key> Config
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-medium">Interactions</div>
          <div className="space-y-1">
            <div>Force/Config: click node to fix or unfix</div>
            <div>Force/Config: drag node to reposition</div>
            <div>Draw: click empty space to add node</div>
            <div>Draw: drag from node to node to add edge</div>
            <div>Delete: click node or edge to remove</div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="font-medium">Notes</div>
          <div className="space-y-1">
            <div>Pan/zoom keyboard or mouse gestures are not available yet.</div>
            <div>Use mode buttons or V/D/E/X/C hotkeys to switch tools.</div>
          </div>
        </div>
      </div>
    </DialogHelper>
  )
}
