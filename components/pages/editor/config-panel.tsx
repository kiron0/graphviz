"use client"

import * as React from "react"
import type { GraphRightPanelCommandItem } from "@/types"
import {
  GRAPH_CONFIG_COMMANDS,
  LARGE_GRAPH_NODE_THRESHOLD,
  useGraphStore,
} from "@/utils"

import { Label } from "@/components/ui/label"
import { ColorPicker } from "@/components/color-picker"
import { NumberCounter } from "@/components/number-counter"

export function ConfigPanel() {
  const { config, actions, nodes } = useGraphStore()
  const isPerformanceMode = nodes.length >= LARGE_GRAPH_NODE_THRESHOLD

  const commands: GraphRightPanelCommandItem[] = React.useMemo(
    () =>
      GRAPH_CONFIG_COMMANDS.map((item) => ({
        key: item.key,
        name: item.name,
        description: item.description,
        command: () => {
          if (item.key === "fix-all") {
            actions.fixAllNodes()
            return
          }
          if (item.key === "unfix-all") {
            actions.unfixAllNodes()
            return
          }
          if (item.key === "arrange-layered") {
            actions.arrangeAsTree()
            return
          }
          if (item.key === "arrange-circular") {
            actions.arrangeCircular()
            return
          }
          actions.arrangeGrid()
        },
      })),
    [actions]
  )

  const handleRadiusChange = (nextValue: number) => {
    const clamped = Math.min(50, Math.max(10, nextValue))
    if (clamped === config.nodeRadius) return
    actions.setState({ config: { ...config, nodeRadius: clamped } })
  }

  const handleEdgeLenChange = (nextValue: number) => {
    const clamped = Math.min(300, Math.max(30, nextValue))
    if (clamped === config.edgeIdealLength) return
    actions.setState({ config: { ...config, edgeIdealLength: clamped } })
  }

  const handleNodeFontSizeChange = (nextValue: number) => {
    const clamped = Math.min(48, Math.max(8, nextValue))
    if (clamped === config.nodeLabelFontSize) return
    actions.setState({
      config: { ...config, nodeLabelFontSize: clamped },
    })
  }

  const handleEdgeFontSizeChange = (nextValue: number) => {
    const clamped = Math.min(48, Math.max(8, nextValue))
    if (clamped === config.edgeLabelFontSize) return
    actions.setState({
      config: { ...config, edgeLabelFontSize: clamped },
    })
  }

  const handleColorChange = (
    key: "nodeBackground" | "nodeColor" | "edgeColor" | "labelColor",
    nextColor: string
  ) => {
    const currentConfig = actions.getState().config
    const currentColor = currentConfig[key]
    if (
      typeof currentColor === "string" &&
      currentColor.toLowerCase() === nextColor.toLowerCase()
    ) {
      return
    }
    actions.setState({
      config: { ...currentConfig, [key]: nextColor },
    })
  }

  const numberRows = [
    {
      label: "Node radius",
      value: config.nodeRadius,
      onChange: handleRadiusChange,
      min: 10,
      max: 50,
      step: 1,
    },
    {
      label: "Edge length",
      value: config.edgeIdealLength,
      onChange: handleEdgeLenChange,
      min: 30,
      max: 300,
      step: 5,
    },
    {
      label: "Node label size",
      value: config.nodeLabelFontSize,
      onChange: handleNodeFontSizeChange,
      min: 8,
      max: 48,
      step: 1,
    },
    {
      label: "Weight label size",
      value: config.edgeLabelFontSize,
      onChange: handleEdgeFontSizeChange,
      min: 8,
      max: 48,
      step: 1,
    },
  ]

  const colorRows = [
    { key: "nodeBackground" as const, label: "Node fill" },
    { key: "nodeColor" as const, label: "Node stroke" },
    { key: "edgeColor" as const, label: "Edge" },
    { key: "labelColor" as const, label: "Label" },
  ]

  return (
    <div className="flex flex-col gap-6 pt-2">
      <section className="flex flex-col gap-2">
        <h3 className="text-muted-foreground text-xs font-medium">Size</h3>
        {numberRows.map((row) => (
          <div
            key={row.label}
            className="flex min-h-9 items-center justify-between gap-3"
          >
            <Label className="text-subtle min-w-0 text-sm font-normal">
              {row.label}
            </Label>
            <NumberCounter
              value={row.value}
              onChange={row.onChange}
              min={row.min}
              max={row.max}
              step={row.step}
            />
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-muted-foreground text-xs font-medium">Color</h3>
        {colorRows.map((row) => (
          <div
            key={row.key}
            className="flex min-h-9 items-center justify-between gap-3"
          >
            <Label className="text-subtle min-w-0 text-sm font-normal">
              {row.label}
            </Label>
            <ColorPicker
              value={config[row.key]}
              onChange={(nextColor) => handleColorChange(row.key, nextColor)}
            />
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-2">
        <h3 className="text-muted-foreground text-xs font-medium">Layout</h3>
        {isPerformanceMode && (
          <p className="bg-muted text-subtle rounded-md px-2.5 py-1.5 text-xs">
            Performance mode is on for this graph of{" "}
            <span className="font-mono tabular-nums">{nodes.length}</span> nodes
          </p>
        )}
        <div className="flex flex-col gap-0.5">
          {commands.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={item.command}
              className="hover:bg-accent focus-visible:ring-ring/50 group -mx-2 flex min-h-9 items-center justify-between gap-3 rounded-md px-2 text-left text-sm transition-colors outline-none focus-visible:ring-[3px]"
            >
              <span className="flex min-w-0 flex-col">
                <span>{item.name}</span>
                <span className="text-muted-foreground truncate text-xs">
                  {item.description}
                </span>
              </span>
              <span className="text-muted-foreground group-hover:text-foreground text-xs transition-colors">
                Run
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}
