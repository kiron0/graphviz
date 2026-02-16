"use client"

import * as React from "react"

import { useGraphStore } from "@/lib/graph-store"
import { cn } from "@/lib/utils"

const MAP_WIDTH = 170
const MAP_HEIGHT = 120
const COMPACT_MAP_WIDTH = 120
const COMPACT_MAP_HEIGHT = 86
const MINIMAP_RADIUS = 10

export function GraphMinimap({
  className,
  compact = false,
}: {
  className?: string
  compact?: boolean
}) {
  const clipId = React.useId()
  const { nodes, edges, canvasSize, focusedNodeId, showMinimap } =
    useGraphStore()
  const mapWidth = compact ? COMPACT_MAP_WIDTH : MAP_WIDTH
  const mapHeight = compact ? COMPACT_MAP_HEIGHT : MAP_HEIGHT

  const model = React.useMemo(() => {
    if (nodes.length === 0) return null

    const padding = 24
    let minX = Infinity
    let minY = Infinity
    let maxX = -Infinity
    let maxY = -Infinity

    for (const node of nodes) {
      if (node.x < minX) minX = node.x
      if (node.y < minY) minY = node.y
      if (node.x > maxX) maxX = node.x
      if (node.y > maxY) maxY = node.y
    }

    minX -= padding
    minY -= padding
    maxX += padding
    maxY += padding

    const worldW = Math.max(1, maxX - minX)
    const worldH = Math.max(1, maxY - minY)
    const sx = mapWidth / worldW
    const sy = mapHeight / worldH

    const mapNodes = nodes.map((node) => ({
      id: node.id,
      x: (node.x - minX) * sx,
      y: (node.y - minY) * sy,
    }))

    const nodeById = new Map(mapNodes.map((n) => [n.id, n]))
    const drawEdges = edges.length <= 1500
    const mapEdges = drawEdges
      ? edges
          .map((edge) => {
            const src = nodeById.get(edge.source)
            const tgt = nodeById.get(edge.target)
            if (!src || !tgt) return null
            return {
              key: `${edge.source}-${edge.target}`,
              x1: src.x,
              y1: src.y,
              x2: tgt.x,
              y2: tgt.y,
            }
          })
          .filter((edge): edge is NonNullable<typeof edge> => !!edge)
      : []

    const rawViewX = (0 - minX) * sx
    const rawViewY = (0 - minY) * sy
    const rawViewW = canvasSize.width * sx
    const rawViewH = canvasSize.height * sy

    const viewW = Math.max(8, Math.min(mapWidth, rawViewW))
    const viewH = Math.max(8, Math.min(mapHeight, rawViewH))
    const viewX = Math.max(0, Math.min(mapWidth - viewW, rawViewX))
    const viewY = Math.max(0, Math.min(mapHeight - viewH, rawViewY))

    return {
      nodes: mapNodes,
      edges: mapEdges,
      drawEdges,
      viewX,
      viewY,
      viewW,
      viewH,
    }
  }, [nodes, edges, canvasSize.height, canvasSize.width, mapHeight, mapWidth])

  if (!showMinimap || !model) return null

  return (
    <div
      className={cn(
        "border-border bg-background/90 pointer-events-none absolute right-3 bottom-3 z-30 rounded-lg border shadow-sm",
        className
      )}
      aria-hidden="true"
    >
      <svg
        className="block"
        width={mapWidth}
        height={mapHeight}
        viewBox={`0 0 ${mapWidth} ${mapHeight}`}
      >
        <defs>
          <clipPath id={clipId}>
            <rect
              x={1}
              y={1}
              width={mapWidth - 2}
              height={mapHeight - 2}
              rx={MINIMAP_RADIUS}
            />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect
            x={1}
            y={1}
            width={mapWidth - 2}
            height={mapHeight - 2}
            rx={MINIMAP_RADIUS}
            fill="currentColor"
            className="text-background"
          />
          {model.drawEdges &&
            model.edges.map((edge) => (
              <line
                key={edge.key}
                x1={edge.x1}
                y1={edge.y1}
                x2={edge.x2}
                y2={edge.y2}
                stroke="currentColor"
                className="text-foreground/35"
                strokeWidth={0.8}
              />
            ))}
          {model.nodes.map((node) => (
            <circle
              key={node.id}
              cx={node.x}
              cy={node.y}
              r={focusedNodeId === node.id ? 2.4 : 1.7}
              fill="currentColor"
              className={
                focusedNodeId === node.id
                  ? "text-primary"
                  : "text-foreground/80"
              }
            />
          ))}
          <rect
            x={model.viewX}
            y={model.viewY}
            width={model.viewW}
            height={model.viewH}
            fill="none"
            stroke="currentColor"
            className="text-foreground"
            strokeWidth={1.1}
          />
        </g>
        <rect
          x={0.5}
          y={0.5}
          width={mapWidth - 1}
          height={mapHeight - 1}
          rx={MINIMAP_RADIUS}
          fill="none"
          stroke="currentColor"
          className="text-border"
          strokeWidth={1}
        />
      </svg>
    </div>
  )
}
