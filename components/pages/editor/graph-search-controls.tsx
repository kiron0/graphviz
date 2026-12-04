"use client"

import * as React from "react"
import { useGraphStore } from "@/utils"
import { ChevronDown, ChevronUp, Search } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function GraphSearchControls({
  className,
  inputWidthClassName = "w-full",
}: {
  className?: string
  inputWidthClassName?: string
}) {
  const { searchQuery, searchMatches, focusedNodeId, actions } = useGraphStore()

  const focusRelative = React.useCallback(
    (delta: 1 | -1) => {
      if (searchMatches.length === 0) return

      const current = focusedNodeId ? searchMatches.indexOf(focusedNodeId) : -1
      const start = current === -1 ? (delta === 1 ? -1 : 0) : current
      const next = (start + delta + searchMatches.length) % searchMatches.length

      actions.setState({ focusedNodeId: searchMatches[next] })
    },
    [actions, focusedNodeId, searchMatches]
  )

  const currentIndex = focusedNodeId ? searchMatches.indexOf(focusedNodeId) : -1
  const hasQuery = searchQuery.trim().length > 0
  const hasMatches = searchMatches.length > 0

  return (
    <div className={cn("relative", inputWidthClassName, className)}>
      <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
      <Input
        value={searchQuery}
        onChange={(e) =>
          actions.setState({
            searchQuery: e.target.value,
          })
        }
        onKeyDown={(e) => {
          if (e.key !== "Enter") return
          e.preventDefault()
          focusRelative(e.shiftKey ? -1 : 1)
        }}
        placeholder="Search graph"
        className={cn("h-8 w-full pl-8", hasQuery ? "pr-24" : "pr-2")}
        aria-label="Search node or edge label"
        aria-controls="graph-canvas-keyboard-help"
      />
      {hasQuery && (
        <div className="absolute inset-y-0 right-1 flex items-center gap-0.5">
          <span
            className="text-muted-foreground mr-1 font-mono text-[11px] tabular-nums"
            aria-live="polite"
          >
            {hasMatches
              ? `${currentIndex === -1 ? 0 : currentIndex + 1}/${searchMatches.length}`
              : "0/0"}
          </span>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => focusRelative(-1)}
            disabled={!hasMatches}
            aria-label="Previous match"
          >
            <ChevronUp />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => focusRelative(1)}
            disabled={!hasMatches}
            aria-label="Next match"
          >
            <ChevronDown />
          </Button>
        </div>
      )}
    </div>
  )
}
