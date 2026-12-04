"use client"

import { useGraphStore } from "@/utils"

import { Kbd } from "@/components/kbd"

export function GraphEmptyState() {
  const { nodes, actions } = useGraphStore()

  if (nodes.length > 0) return null

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-8">
      <div className="pointer-events-auto flex max-w-xs flex-col items-center gap-3 text-center">
        <h2 className="text-base font-medium">Empty graph</h2>
        <p className="text-subtle text-sm leading-relaxed">
          Type edges like <code className="font-mono">0 1</code> in the edge
          list, or switch to{" "}
          <button
            type="button"
            onClick={() => actions.setState({ mode: "draw" })}
            className="text-foreground decoration-border hover:decoration-foreground underline underline-offset-4 transition-colors"
          >
            Draw
          </button>{" "}
          <Kbd>D</Kbd> and click the canvas.
        </p>
      </div>
    </div>
  )
}
