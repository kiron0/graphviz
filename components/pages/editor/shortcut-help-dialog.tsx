"use client"

import * as React from "react"
import { CircleHelp } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { DialogHelper } from "@/components/dialog-helper"
import { Kbd } from "@/components/kbd"

type Row = { action: string; keys?: string[][] }

const SECTIONS: { title: string; rows: Row[] }[] = [
  {
    title: "Keyboard",
    rows: [
      { action: "Undo", keys: [["Ctrl/Cmd", "Z"]] },
      { action: "Redo", keys: [["Shift", "Ctrl/Cmd", "Z"]] },
      { action: "Copy share link", keys: [["Shift", "Ctrl/Cmd", "S"]] },
      { action: "Open this dialog", keys: [["?"]] },
      { action: "Switch mode", keys: [["V"], ["D"], ["E"], ["X"], ["C"]] },
    ],
  },
  {
    title: "Canvas focus",
    rows: [
      { action: "Cycle nodes", keys: [["Tab"], ["Shift", "Tab"]] },
      { action: "Move focused node", keys: [["Arrows"]] },
      { action: "Pin or unpin focused node", keys: [["Space"]] },
      { action: "Delete focused node, delete mode", keys: [["Delete"]] },
    ],
  },
  {
    title: "Search and edit",
    rows: [
      { action: "Next match", keys: [["Enter"]] },
      { action: "Previous match", keys: [["Shift", "Enter"]] },
      { action: "Save label", keys: [["Enter"]] },
      { action: "Cancel label edit", keys: [["Esc"]] },
    ],
  },
  {
    title: "Pointer",
    rows: [
      { action: "Force: click a node to pin it, drag to move" },
      {
        action:
          "Draw: click empty space for a node, drag between nodes for an edge",
      },
      { action: "Edit: click a node or edge to rename or weight it" },
      { action: "Delete: click a node or edge, then confirm" },
      { action: "Graphs over 500 nodes switch to performance mode" },
    ],
  },
]

function Keys({ combos }: { combos: string[][] }) {
  return (
    <span className="flex shrink-0 flex-wrap items-center justify-end gap-1">
      {combos.map((combo, i) => (
        <span key={i} className="flex items-center gap-0.5">
          {i > 0 && (
            <span className="text-muted-foreground mr-0.5 text-xs">or</span>
          )}
          {combo.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </span>
      ))}
    </span>
  )
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return (
    target.isContentEditable ||
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT"
  )
}

export function ShortcutHelpDialog({
  compact = false,
  className,
}: {
  compact?: boolean
  className?: string
}) {
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const isQuestionMark = e.key === "?" || (e.key === "/" && e.shiftKey)
      if (!isQuestionMark) return
      e.preventDefault()
      setOpen(true)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <DialogHelper
      title="Shortcuts"
      description="Keys and pointer actions for the editor"
      open={open}
      setOpen={setOpen}
      trigger={
        compact ? (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Show shortcuts help"
            title="Shortcuts (?)"
            className={className}
          >
            <CircleHelp />
          </Button>
        ) : (
          <Button
            variant="secondary"
            size="default"
            className={cn("gap-2", className)}
          >
            <CircleHelp className="h-4 w-4" />
            Help
          </Button>
        )
      }
      className="max-w-3xl"
    >
      <div className="grid gap-x-10 gap-y-6 text-sm sm:grid-cols-2">
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <h3 className="text-muted-foreground mb-2 text-xs font-medium">
              {section.title}
            </h3>
            <ul className="divide-border divide-y">
              {section.rows.map((row) => (
                <li
                  key={row.action}
                  className="flex min-h-9 items-center justify-between gap-4 py-1.5"
                >
                  <span className={row.keys ? "" : "text-subtle"}>
                    {row.action}
                  </span>
                  {row.keys && <Keys combos={row.keys} />}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </DialogHelper>
  )
}
