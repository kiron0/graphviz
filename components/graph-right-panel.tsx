"use client"

import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useGraphStore } from "@/lib/graph-store"
import type { InteractionMode } from "@/lib/graph-types"

const DEBOUNCE_MS = 400

const MODE_INFO: Record<
  InteractionMode,
  { title: string; description: string; bullets: string[] }
> = {
  force: {
    title: "Force mode",
    description:
      "In this mode, there is a gravitation pull that acts on the nodes and keeps them in the center of the drawing area. Also, the nodes exert a force on each other, making the whole graph look and act like real objects in space.",
    bullets: [
      "Nodes support drag and drop.",
      "Dragged nodes continue with physics simulation.",
      "You can fix/unfix a node by simple click.",
    ],
  },
  draw: {
    title: "Draw mode",
    description:
      "In this mode, you can add new nodes and edges to the graph. Changes automatically update in the text editor.",
    bullets: [
      "Click on empty space to add a new node.",
      "Drag from one node to another to create an edge.",
      "New nodes are created as fixed.",
    ],
  },
  edit: {
    title: "Edit mode",
    description:
      "In this mode, you can edit node labels by clicking on them. Changes instantly update the text editor.",
    bullets: [
      "Click on a node to edit its label.",
      "Press Enter to confirm the new label.",
      "Press Escape to cancel editing.",
    ],
  },
  delete: {
    title: "Delete mode",
    description:
      "In this mode, you can delete nodes and edges from the graph. Changes automatically sync to the text editor.",
    bullets: [
      "Click on a node to delete it and all its edges.",
      "Click on an edge to delete just that edge.",
    ],
  },
  config: {
    title: "Config mode",
    description:
      "In this mode, you can configure the visual properties of the graph and run special commands.",
    bullets: [
      "Adjust node radius, edge length, and colors.",
      "Fix or unfix all nodes at once.",
      "Arrange nodes as a tree layout.",
    ],
  },
}

function ConfigPanel() {
  const { config, actions } = useGraphStore()

  // -- Debounced local state for Node Radius --
  const [localRadius, setLocalRadius] = useState(config.nodeRadius)
  const radiusTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Sync local state when store changes externally
  useEffect(() => {
    setLocalRadius(config.nodeRadius)
  }, [config.nodeRadius])

  const handleRadiusChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value
    const num = parseInt(raw, 10)
    const clamped =
      raw === "" || isNaN(num) ? 25 : Math.min(60, Math.max(10, num))
    setLocalRadius(clamped)

    if (radiusTimer.current) clearTimeout(radiusTimer.current)
    radiusTimer.current = setTimeout(() => {
      actions.setState({ config: { ...config, nodeRadius: clamped } })
    }, DEBOUNCE_MS)
  }

  // -- Debounced local state for Edge Length --
  const [localEdgeLen, setLocalEdgeLen] = useState(config.edgeIdealLength)
  const edgeLenTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setLocalEdgeLen(config.edgeIdealLength)
  }, [config.edgeIdealLength])

  const handleEdgeLenChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value
    const num = parseInt(raw, 10)
    const clamped =
      raw === "" || isNaN(num) ? 100 : Math.min(300, Math.max(30, num))
    setLocalEdgeLen(clamped)

    if (edgeLenTimer.current) clearTimeout(edgeLenTimer.current)
    edgeLenTimer.current = setTimeout(() => {
      actions.setState({ config: { ...config, edgeIdealLength: clamped } })
    }, DEBOUNCE_MS)
  }

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (radiusTimer.current) clearTimeout(radiusTimer.current)
      if (edgeLenTimer.current) clearTimeout(edgeLenTimer.current)
    }
  }, [])

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <Label className="text-muted-foreground text-xs">Node Radius</Label>
        <Input
          type="number"
          min={10}
          max={60}
          value={localRadius}
          onChange={handleRadiusChange}
          className="h-9 w-20 text-xs"
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <Label className="text-muted-foreground text-xs">Edge Length</Label>
        <Input
          type="number"
          min={30}
          max={300}
          value={localEdgeLen}
          onChange={handleEdgeLenChange}
          className="h-9 w-20 text-xs"
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <Label className="text-muted-foreground text-xs">Node Background</Label>
        <input
          type="color"
          value={config.nodeBackground}
          onChange={(e) =>
            actions.setState({
              config: { ...config, nodeBackground: e.target.value },
            })
          }
          className="border-border h-9 w-12 cursor-pointer rounded-md border bg-transparent"
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <Label className="text-muted-foreground text-xs">Node Color</Label>
        <input
          type="color"
          value={config.nodeColor}
          onChange={(e) =>
            actions.setState({
              config: { ...config, nodeColor: e.target.value },
            })
          }
          className="border-border h-9 w-12 cursor-pointer rounded-md border bg-transparent"
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <Label className="text-muted-foreground text-xs">Edge Color</Label>
        <input
          type="color"
          value={config.edgeColor}
          onChange={(e) =>
            actions.setState({
              config: { ...config, edgeColor: e.target.value },
            })
          }
          className="border-border h-9 w-12 cursor-pointer rounded-md border bg-transparent"
        />
      </div>

      <div className="border-border mt-2 border-t pt-3">
        <div className="text-muted-foreground mb-3 text-xs font-semibold">
          Run Command
        </div>
        <div className="flex flex-col gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="w-full justify-start"
            onClick={() => actions.fixAllNodes()}
          >
            Fix all nodes
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="w-full justify-start"
            onClick={() => actions.unfixAllNodes()}
          >
            Unfix all nodes
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="w-full justify-start"
            onClick={() => actions.arrangeAsTree()}
          >
            Arrange as tree
          </Button>
        </div>
      </div>
    </div>
  )
}

export function GraphRightPanel() {
  const { mode } = useGraphStore()
  const info = MODE_INFO[mode]

  return (
    <div className="flex h-full flex-col">
      <div className="border-border flex-1 overflow-auto rounded-lg border p-4">
        <h3 className="text-foreground mb-3 text-base font-bold">
          {info.title}
        </h3>
        {mode === "config" ? (
          <ConfigPanel />
        ) : (
          <>
            <p className="text-muted-foreground mb-3 text-sm leading-relaxed">
              {info.description}
            </p>
            <div className="text-muted-foreground text-sm">
              <p className="mb-2">Ways you can interact with the graph:</p>
              <ul className="list-disc space-y-1 pl-5">
                {info.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
