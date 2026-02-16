"use client"

import * as React from "react"

import { useGraphStore } from "@/lib/graph-store"
import type { InteractionMode } from "@/lib/graph-types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ColorPicker } from "@/components/color-picker"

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
      "Dragging keeps each node's fixed/unfixed state.",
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
      "Click on an edge to edit weight and label.",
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
      "Arrange nodes as layered, circular, or grid layouts.",
    ],
  },
}

interface CommandItem {
  name: string
  description: string
  command: () => void
  valueLabel?: string
}

function ConfigPanel() {
  const { config, actions, nodes, showMinimap } = useGraphStore()
  const isPerformanceMode = nodes.length >= 500

  const commands: CommandItem[] = React.useMemo(
    () => [
      {
        name: "Show minimap",
        description: "Show the minimap in the graph.",
        command: () => actions.setState({ showMinimap: !showMinimap }),
        valueLabel: showMinimap ? "On" : "Off",
      },
      {
        name: "Fix all nodes",
        description: "Fix all nodes in the graph.",
        command: () => actions.fixAllNodes(),
      },
      {
        name: "Unfix all nodes",
        description: "Unfix all nodes in the graph.",
        command: () => actions.unfixAllNodes(),
      },
      {
        name: "Arrange layered",
        description: "Arrange nodes as layered in the graph.",
        command: () => actions.arrangeAsTree(),
      },
      {
        name: "Arrange circular",
        description: "Arrange nodes as circular in the graph.",
        command: () => actions.arrangeCircular(),
      },
      {
        name: "Arrange grid",
        description: "Arrange nodes as grid in the graph.",
        command: () => actions.arrangeGrid(),
      },
    ],
    [actions, showMinimap]
  )

  const [localRadius, setLocalRadius] = React.useState(config.nodeRadius)
  const radiusTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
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

  const [localEdgeLen, setLocalEdgeLen] = React.useState(config.edgeIdealLength)
  const edgeLenTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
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

  React.useEffect(() => {
    return () => {
      if (radiusTimer.current) clearTimeout(radiusTimer.current)
      if (edgeLenTimer.current) clearTimeout(edgeLenTimer.current)
    }
  }, [])

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <Label className="text-muted-foreground min-w-0 text-xs leading-tight">
          Node Radius
        </Label>
        <Input
          type="number"
          min={10}
          max={60}
          value={localRadius}
          onChange={handleRadiusChange}
          className="h-9 w-20 min-w-20 text-xs"
        />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <Label className="text-muted-foreground min-w-0 text-xs leading-tight">
          Edge Length
        </Label>
        <Input
          type="number"
          min={30}
          max={300}
          value={localEdgeLen}
          onChange={handleEdgeLenChange}
          className="h-9 w-20 min-w-20 text-xs"
        />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <Label className="text-muted-foreground min-w-0 text-xs leading-tight">
          Node Background
        </Label>
        <ColorPicker
          value={config.nodeBackground}
          onChange={(nextColor) =>
            actions.setState({
              config: { ...config, nodeBackground: nextColor },
            })
          }
          className="justify-self-end"
        />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <Label className="text-muted-foreground min-w-0 text-xs leading-tight">
          Node Color
        </Label>
        <ColorPicker
          value={config.nodeColor}
          onChange={(nextColor) =>
            actions.setState({
              config: { ...config, nodeColor: nextColor },
            })
          }
          className="justify-self-end"
        />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <Label className="text-muted-foreground min-w-0 text-xs leading-tight">
          Edge Color
        </Label>
        <ColorPicker
          value={config.edgeColor}
          onChange={(nextColor) =>
            actions.setState({
              config: { ...config, edgeColor: nextColor },
            })
          }
          className="justify-self-end"
        />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
        <Label className="text-muted-foreground min-w-0 text-xs leading-tight">
          Label Color
        </Label>
        <ColorPicker
          value={config.labelColor}
          onChange={(nextColor) =>
            actions.setState({
              config: { ...config, labelColor: nextColor },
            })
          }
          className="justify-self-end"
        />
      </div>

      <div className="border-border mt-2 border-t pt-3">
        <div className="text-muted-foreground mb-3 text-xs font-semibold">
          Run Command
        </div>
        {isPerformanceMode && (
          <div className="bg-muted text-muted-foreground mb-3 rounded-md px-2 py-1 text-[11px]">
            Performance mode active for large graph ({nodes.length} nodes)
          </div>
        )}
        <div className="flex flex-col gap-2">
          {commands.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between rounded-md border px-2 py-1.5"
              title={item.description}
            >
              <div className="min-w-0">
                <div className="text-muted-foreground text-xs">{item.name}</div>
              </div>
              <Button
                variant={item.valueLabel === "On" ? "default" : "secondary"}
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={item.command}
              >
                {item.valueLabel ?? "Run"}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function GraphRightPanel() {
  const { mode } = useGraphStore()
  const info = MODE_INFO[mode]

  return (
    <div className="flex min-h-0 flex-col">
      <div className="border-border min-h-0 flex-1 overflow-auto rounded-lg border p-4">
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
