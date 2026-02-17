"use client"

import * as React from "react"

import { simulateForces } from "@/lib/force-simulation"
import { useGraphStore } from "@/lib/graph-store"
import type { GraphEdge, GraphNode } from "@/lib/graph-types"
import { useIsMobile } from "@/hooks/use-mobile"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AlertDialogHelper } from "@/components/alert-dialog-helper"
import { GraphEmptyState } from "@/components/graph-empty-state"
import { GraphMinimap } from "@/components/graph-minimap"

type PendingDelete =
  | {
      type: "node"
      id: string
      label: string
      connectedEdges: number
    }
  | {
      type: "edge"
      source: string
      target: string
    }

type EditingEdge = {
  source: string
  target: string
}

type EdgeSegment = {
  edge: GraphEdge
  src: GraphNode
  tgt: GraphNode
}

const PERFORMANCE_NODE_THRESHOLD = 500

function getEdgeMetaText(edge: { weight?: number; label?: string }) {
  const label = edge.label?.trim()
  const hasWeight =
    typeof edge.weight === "number" && Number.isFinite(edge.weight)
  if (label && hasWeight) return `${label}:${edge.weight}`
  if (label) return label
  if (hasWeight) return `w:${edge.weight}`
  return ""
}

export function GraphCanvas() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const containerRef = React.useRef<HTMLDivElement>(null)
  const animFrameRef = React.useRef<number>(0)
  const {
    nodes,
    edges,
    direction,
    mode,
    config,
    actions,
    canvasSize,
    searchMatches,
    focusedNodeId,
  } = useGraphStore()
  const isMobile = useIsMobile()

  const [dragging, setDragging] = React.useState<string | null>(null)
  const [drawSource, setDrawSource] = React.useState<string | null>(null)
  const [editingNode, setEditingNode] = React.useState<string | null>(null)
  const [editingEdge, setEditingEdge] = React.useState<EditingEdge | null>(null)
  const [editValue, setEditValue] = React.useState("")
  const [edgeWeightValue, setEdgeWeightValue] = React.useState("")
  const [edgeLabelValue, setEdgeLabelValue] = React.useState("")
  const [edgeEditError, setEdgeEditError] = React.useState<string | null>(null)
  const [editPos, setEditPos] = React.useState({ x: 0, y: 0 })
  const [pendingDelete, setPendingDelete] =
    React.useState<PendingDelete | null>(null)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = React.useState(false)
  const didDrag = React.useRef(false)
  const dragStartFixed = React.useRef<boolean | null>(null)
  const mouseDownPos = React.useRef({ x: 0, y: 0 })

  const hitRadius = isMobile ? config.nodeRadius * 1.5 : config.nodeRadius
  const isPerformanceMode = nodes.length >= PERFORMANCE_NODE_THRESHOLD

  const nodeById = React.useMemo(() => {
    const map = new Map<string, GraphNode>()
    nodes.forEach((node) => map.set(node.id, node))
    return map
  }, [nodes])

  const edgeSegments = React.useMemo(() => {
    const segments: EdgeSegment[] = []
    edges.forEach((edge) => {
      const src = nodeById.get(edge.source)
      const tgt = nodeById.get(edge.target)
      if (!src || !tgt) return
      segments.push({ edge, src, tgt })
    })
    return segments
  }, [edges, nodeById])

  const nodeSpatialIndex = React.useMemo(() => {
    const cellSize = Math.max(24, hitRadius * 2 + 8)
    const cells = new Map<string, number[]>()
    nodes.forEach((node, idx) => {
      const cellX = Math.floor(node.x / cellSize)
      const cellY = Math.floor(node.y / cellSize)
      const key = `${cellX},${cellY}`
      const bucket = cells.get(key)
      if (bucket) {
        bucket.push(idx)
      } else {
        cells.set(key, [idx])
      }
    })
    return { cellSize, cells }
  }, [nodes, hitRadius])

  React.useEffect(() => {
    const container = containerRef.current
    if (!container) return
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect
        const nextWidth = Math.floor(width)
        const nextHeight = Math.floor(height)
        if (nextWidth <= 0 || nextHeight <= 0) {
          continue
        }

        const current = actions.getState().canvasSize
        if (current.width === nextWidth && current.height === nextHeight) {
          continue
        }

        actions.setCanvasSize(nextWidth, nextHeight)
      }
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [actions])

  React.useEffect(() => {
    if (mode !== "force" && mode !== "config") return
    if (canvasSize.width <= 0 || canvasSize.height <= 0) return

    let running = true
    let frameCount = 0
    const updateEveryNFrames = isPerformanceMode ? 2 : 1
    const step = () => {
      if (!running) return
      frameCount += 1
      if (frameCount % updateEveryNFrames === 0) {
        const state = actions.getState()
        if (state.nodes.length > 0) {
          const cx = canvasSize.width / 2
          const cy = canvasSize.height / 2
          const updated = simulateForces(
            state.nodes,
            state.edges,
            cx,
            cy,
            state.config.edgeIdealLength
          )
          actions.setNodes(updated, { recordHistory: false })
        }
      }
      animFrameRef.current = requestAnimationFrame(step)
    }
    animFrameRef.current = requestAnimationFrame(step)
    return () => {
      running = false
      cancelAnimationFrame(animFrameRef.current)
    }
  }, [mode, actions, canvasSize, isPerformanceMode])

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (canvasSize.width <= 0 || canvasSize.height <= 0) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    canvas.width = canvasSize.width * dpr
    canvas.height = canvasSize.height * dpr
    canvas.style.width = `${canvasSize.width}px`
    canvas.style.height = `${canvasSize.height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    ctx.clearRect(0, 0, canvasSize.width, canvasSize.height)

    const computedStyle = getComputedStyle(canvas)
    const resolveColor = (color: string) => {
      if (color.startsWith("var(")) {
        const varName = color.match(/var\(([^)]+)\)/)?.[1]
        if (varName) {
          const val = computedStyle.getPropertyValue(varName).trim()
          return val || color
        }
      }
      return color
    }
    const nodeBackground = resolveColor(config.nodeBackground)
    const nodeColor = resolveColor(config.nodeColor)
    const edgeColor = resolveColor(config.edgeColor)
    const labelColor = resolveColor(config.labelColor)
    const focusColor = resolveColor("var(--primary)")
    const highlightedNodeIds = new Set(searchMatches)
    const shouldRenderEdgeMeta = !isPerformanceMode
    const shouldRenderAllNodeLabels = !isPerformanceMode

    edgeSegments.forEach(({ edge, src, tgt }) => {
      ctx.beginPath()
      ctx.strokeStyle = edgeColor
      ctx.lineWidth = 1.5
      ctx.moveTo(src.x, src.y)
      ctx.lineTo(tgt.x, tgt.y)
      ctx.stroke()

      if (direction === "directed") {
        const angle = Math.atan2(tgt.y - src.y, tgt.x - src.x)
        const arrowLen = 12
        const dx = tgt.x - src.x
        const dy = tgt.y - src.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        const r = config.nodeRadius
        const ratio = (dist - r) / dist
        const ax = src.x + dx * ratio
        const ay = src.y + dy * ratio

        ctx.beginPath()
        ctx.fillStyle = edgeColor
        ctx.moveTo(ax, ay)
        ctx.lineTo(
          ax - arrowLen * Math.cos(angle - Math.PI / 7),
          ay - arrowLen * Math.sin(angle - Math.PI / 7)
        )
        ctx.lineTo(
          ax - arrowLen * Math.cos(angle + Math.PI / 7),
          ay - arrowLen * Math.sin(angle + Math.PI / 7)
        )
        ctx.closePath()
        ctx.fill()
      }

      const metaText = shouldRenderEdgeMeta ? getEdgeMetaText(edge) : ""
      if (metaText) {
        const midX = (src.x + tgt.x) / 2
        const midY = (src.y + tgt.y) / 2
        const dx = tgt.x - src.x
        const dy = tgt.y - src.y
        const length = Math.hypot(dx, dy) || 1
        const normalX = -dy / length
        const normalY = dx / length
        const textX = midX + normalX * 10
        const textY = midY + normalY * 10

        ctx.font = "11px sans-serif"
        const textWidth = ctx.measureText(metaText).width
        const padX = 4
        const padY = 2
        ctx.fillStyle = nodeBackground
        ctx.fillRect(
          textX - textWidth / 2 - padX,
          textY - 8 - padY,
          textWidth + padX * 2,
          12 + padY * 2
        )
        ctx.fillStyle = labelColor
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(metaText, textX, textY)
      }
    })

    nodes.forEach((node) => {
      const isHighlighted = highlightedNodeIds.has(node.id)
      const isFocused = focusedNodeId === node.id
      if (isHighlighted) {
        ctx.beginPath()
        ctx.arc(node.x, node.y, config.nodeRadius + 5, 0, Math.PI * 2)
        ctx.strokeStyle = isFocused ? focusColor : edgeColor
        ctx.lineWidth = isFocused ? 3 : 2
        ctx.stroke()
      }

      ctx.beginPath()
      ctx.arc(node.x, node.y, config.nodeRadius, 0, Math.PI * 2)
      ctx.fillStyle = nodeBackground
      ctx.fill()
      ctx.strokeStyle = isFocused ? focusColor : nodeColor
      const isTemporarilyPinnedForDrag =
        dragging === node.id && dragStartFixed.current === false
      const baseLineWidth = node.fixed && !isTemporarilyPinnedForDrag ? 6 : 2
      ctx.lineWidth = isFocused ? Math.max(4, baseLineWidth) : baseLineWidth
      ctx.stroke()

      if (shouldRenderAllNodeLabels || isHighlighted || isFocused) {
        ctx.fillStyle = labelColor
        ctx.font = `${Math.max(12, config.nodeRadius * 0.6)}px sans-serif`
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(node.label, node.x, node.y)
      }
    })
  }, [
    nodes,
    edgeSegments,
    direction,
    config,
    canvasSize,
    dragging,
    searchMatches,
    focusedNodeId,
    isPerformanceMode,
  ])

  const findNodeAt = React.useCallback(
    (x: number, y: number): GraphNode | null => {
      if (isPerformanceMode) {
        const cellX = Math.floor(x / nodeSpatialIndex.cellSize)
        const cellY = Math.floor(y / nodeSpatialIndex.cellSize)
        const candidateIndices: number[] = []

        for (let dx = -1; dx <= 1; dx++) {
          for (let dy = -1; dy <= 1; dy++) {
            const key = `${cellX + dx},${cellY + dy}`
            const bucket = nodeSpatialIndex.cells.get(key)
            if (!bucket) continue
            candidateIndices.push(...bucket)
          }
        }

        candidateIndices.sort((a, b) => b - a)
        for (const idx of candidateIndices) {
          const n = nodes[idx]
          if (!n) continue
          const dx = n.x - x
          const dy = n.y - y
          if (dx * dx + dy * dy <= hitRadius * hitRadius) {
            return n
          }
        }
        return null
      }

      for (let i = nodes.length - 1; i >= 0; i--) {
        const n = nodes[i]
        const dx = n.x - x
        const dy = n.y - y
        if (dx * dx + dy * dy <= hitRadius * hitRadius) {
          return n
        }
      }
      return null
    },
    [nodes, hitRadius, isPerformanceMode, nodeSpatialIndex]
  )

  const findEdgeAt = React.useCallback(
    (x: number, y: number): GraphEdge | null => {
      const edgeHitDist = isMobile ? 16 : 8
      for (const { edge, src, tgt } of edgeSegments) {
        const dx = tgt.x - src.x
        const dy = tgt.y - src.y
        const lenSq = dx * dx + dy * dy
        if (lenSq === 0) continue

        const t = Math.max(
          0,
          Math.min(1, ((x - src.x) * dx + (y - src.y) * dy) / lenSq)
        )
        const projX = src.x + t * dx
        const projY = src.y + t * dy
        const dist = Math.sqrt((x - projX) ** 2 + (y - projY) ** 2)
        if (dist < edgeHitDist) {
          return edge
        }
      }
      return null
    },
    [edgeSegments, isMobile]
  )

  const queueNodeDelete = React.useCallback(
    (node: GraphNode) => {
      const connectedEdges = edges.reduce((count, edge) => {
        if (edge.source === node.id || edge.target === node.id) {
          return count + 1
        }
        return count
      }, 0)
      setPendingDelete({
        type: "node",
        id: node.id,
        label: node.label,
        connectedEdges,
      })
      setDeleteConfirmOpen(true)
    },
    [edges]
  )

  const queueEdgeDelete = React.useCallback((edge: GraphEdge) => {
    setPendingDelete({
      type: "edge",
      source: edge.source,
      target: edge.target,
    })
    setDeleteConfirmOpen(true)
  }, [])

  const openNodeEditor = React.useCallback(
    (node: GraphNode) => {
      setEditingEdge(null)
      setEdgeEditError(null)
      setEditingNode(node.id)
      setEditValue(node.label)
      const rect = canvasRef.current?.getBoundingClientRect()
      if (rect) {
        setEditPos({
          x: node.x + rect.left,
          y: node.y + rect.top - config.nodeRadius - 30,
        })
      }
    },
    [config.nodeRadius]
  )

  const openEdgeEditor = React.useCallback(
    (edge: GraphEdge) => {
      setEditingNode(null)
      setEditValue("")
      setEditingEdge({ source: edge.source, target: edge.target })
      setEdgeWeightValue(
        typeof edge.weight === "number" ? String(edge.weight) : ""
      )
      setEdgeLabelValue(edge.label || "")
      setEdgeEditError(null)
      const src = nodeById.get(edge.source)
      const tgt = nodeById.get(edge.target)
      const rect = canvasRef.current?.getBoundingClientRect()
      if (rect && src && tgt) {
        setEditPos({
          x: (src.x + tgt.x) / 2 + rect.left,
          y: (src.y + tgt.y) / 2 + rect.top - 24,
        })
      }
    },
    [nodeById]
  )

  const getCanvasCoords = React.useCallback(
    (
      e:
        | React.MouseEvent
        | React.TouchEvent
        | React.PointerEvent
        | MouseEvent
        | TouchEvent
        | PointerEvent
    ) => {
      const rect = canvasRef.current?.getBoundingClientRect()
      if (!rect) return { x: 0, y: 0 }

      let clientX: number, clientY: number
      if ("touches" in e) {
        const touch = e.touches[0] || (e as TouchEvent).changedTouches[0]
        if (!touch) return { x: 0, y: 0 }
        clientX = touch.clientX
        clientY = touch.clientY
      } else {
        clientX = (e as MouseEvent).clientX
        clientY = (e as MouseEvent).clientY
      }

      return { x: clientX - rect.left, y: clientY - rect.top }
    },
    []
  )

  const handlePointerDown = React.useCallback(
    (x: number, y: number) => {
      mouseDownPos.current = { x, y }
      didDrag.current = false
      const node = findNodeAt(x, y)
      if (node) {
        actions.setState({ focusedNodeId: node.id })
      }

      if (mode === "force" || mode === "config") {
        if (node) {
          setDragging(node.id)
          dragStartFixed.current = node.fixed
          if (!node.fixed) {
            actions.setNodeFixed(node.id, true, { recordHistory: false })
          }
        }
      } else if (mode === "draw") {
        if (node) {
          setDrawSource(node.id)
        } else {
          const state = actions.getState()
          const id = String(state.nodes.length)
          const offset = state.indexMode === "1-index" ? 1 : 0
          const label =
            state.indexMode === "custom"
              ? state.customLabels[id] || String(state.nodes.length)
              : String(state.nodes.length + offset)
          actions.addNode({
            id,
            label,
            x,
            y,
            vx: 0,
            vy: 0,
            fixed: true,
          })
        }
      } else if (mode === "edit") {
        if (node) {
          openNodeEditor(node)
        } else {
          const edge = findEdgeAt(x, y)
          if (edge) {
            openEdgeEditor(edge)
          }
        }
      } else if (mode === "delete") {
        if (node) {
          queueNodeDelete(node)
        } else {
          const edge = findEdgeAt(x, y)
          if (edge) {
            queueEdgeDelete(edge)
          }
        }
      }
    },
    [
      findNodeAt,
      findEdgeAt,
      mode,
      actions,
      openNodeEditor,
      openEdgeEditor,
      queueNodeDelete,
      queueEdgeDelete,
    ]
  )

  const handlePointerMove = React.useCallback(
    (x: number, y: number) => {
      const dx = x - mouseDownPos.current.x
      const dy = y - mouseDownPos.current.y
      if (dx * dx + dy * dy > 9) {
        didDrag.current = true
      }

      if (dragging) {
        actions.updateNodePosition(dragging, x, y, { recordHistory: false })
      }
    },
    [dragging, actions]
  )

  const handlePointerUp = React.useCallback(
    (x: number, y: number) => {
      if (mode === "force" || mode === "config") {
        if (dragging) {
          if (didDrag.current) {
            actions.updateNodePosition(dragging, x, y)
            const wasFixed = dragStartFixed.current ?? false
            actions.setNodeFixed(dragging, wasFixed, { recordHistory: false })
          } else {
            const wasFixed = dragStartFixed.current ?? false
            actions.setNodeFixed(dragging, !wasFixed)
          }
          dragStartFixed.current = null
          setDragging(null)
        }
      } else if (mode === "draw" && drawSource) {
        const node = findNodeAt(x, y)
        if (node && node.id !== drawSource) {
          actions.addEdge({ source: drawSource, target: node.id })
        }
        setDrawSource(null)
      } else {
        setDragging(null)
      }
    },
    [mode, dragging, drawSource, actions, findNodeAt]
  )

  const handleCanvasPointerDown = (
    e: React.PointerEvent<HTMLCanvasElement>
  ) => {
    e.preventDefault()
    const { x, y } = getCanvasCoords(e)
    handlePointerDown(x, y)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const handleCanvasPointerMove = (
    e: React.PointerEvent<HTMLCanvasElement>
  ) => {
    e.preventDefault()
    const { x, y } = getCanvasCoords(e)
    handlePointerMove(x, y)
  }
  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    const { x, y } = getCanvasCoords(e)
    handlePointerUp(x, y)
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  const handleCanvasPointerCancel = () => {
    if (dragging && dragStartFixed.current !== null) {
      actions.setNodeFixed(dragging, dragStartFixed.current, {
        recordHistory: false,
      })
    }
    dragStartFixed.current = null
    setDragging(null)
    setDrawSource(null)
  }

  const handleCanvasFocus = () => {
    if (nodes.length === 0) return
    if (!focusedNodeId || !nodes.some((n) => n.id === focusedNodeId)) {
      actions.setState({ focusedNodeId: nodes[0].id })
    }
  }

  const handleCanvasKeyDown = (e: React.KeyboardEvent<HTMLCanvasElement>) => {
    if (nodes.length === 0) return

    const currentIndex =
      focusedNodeId && nodes.some((n) => n.id === focusedNodeId)
        ? nodes.findIndex((n) => n.id === focusedNodeId)
        : 0
    const currentNode = nodes[Math.max(0, currentIndex)]
    if (!currentNode) return

    const moveStep = e.shiftKey ? 30 : 10

    if (e.key === "Tab") {
      e.preventDefault()
      const delta = e.shiftKey ? -1 : 1
      const nextIndex = (currentIndex + delta + nodes.length) % nodes.length
      actions.setState({ focusedNodeId: nodes[nextIndex].id })
      return
    }

    if (e.key === "Home") {
      e.preventDefault()
      actions.setState({ focusedNodeId: nodes[0].id })
      return
    }

    if (e.key === "End") {
      e.preventDefault()
      actions.setState({ focusedNodeId: nodes[nodes.length - 1].id })
      return
    }

    if (e.key === "ArrowUp") {
      e.preventDefault()
      actions.updateNodePosition(
        currentNode.id,
        currentNode.x,
        currentNode.y - moveStep
      )
      return
    }

    if (e.key === "ArrowDown") {
      e.preventDefault()
      actions.updateNodePosition(
        currentNode.id,
        currentNode.x,
        currentNode.y + moveStep
      )
      return
    }

    if (e.key === "ArrowLeft") {
      e.preventDefault()
      actions.updateNodePosition(
        currentNode.id,
        currentNode.x - moveStep,
        currentNode.y
      )
      return
    }

    if (e.key === "ArrowRight") {
      e.preventDefault()
      actions.updateNodePosition(
        currentNode.id,
        currentNode.x + moveStep,
        currentNode.y
      )
      return
    }

    if (e.key === " " && (mode === "force" || mode === "config")) {
      e.preventDefault()
      actions.toggleNodeFixed(currentNode.id)
      return
    }

    if (e.key === "Enter" && mode === "edit") {
      e.preventDefault()
      openNodeEditor(currentNode)
      return
    }

    if ((e.key === "Delete" || e.key === "Backspace") && mode === "delete") {
      e.preventDefault()
      queueNodeDelete(currentNode)
    }
  }

  const handleEditSubmit = () => {
    if (editingNode !== null) {
      const state = actions.getState()
      const newCustomLabels = {
        ...state.customLabels,
        [editingNode]: editValue,
      }
      actions.setState(
        { customLabels: newCustomLabels },
        { recordHistory: true }
      )
      const newNodes = state.nodes.map((n) =>
        n.id === editingNode ? { ...n, label: editValue } : n
      )
      actions.setNodes(newNodes, { recordHistory: false })
      setEditingNode(null)
    }
  }

  const handleEdgeEditSubmit = () => {
    if (!editingEdge) return

    const trimmedWeight = edgeWeightValue.trim()
    let nextWeight: number | undefined = undefined
    if (trimmedWeight !== "") {
      const parsed = Number(trimmedWeight)
      if (!Number.isFinite(parsed)) {
        setEdgeEditError("Weight must be a finite number.")
        return
      }
      nextWeight = parsed
    }

    const trimmedLabel = edgeLabelValue.trim()
    const matchEdge = (edge: { source: string; target: string }) =>
      direction === "directed"
        ? edge.source === editingEdge.source &&
          edge.target === editingEdge.target
        : (edge.source === editingEdge.source &&
            edge.target === editingEdge.target) ||
          (edge.source === editingEdge.target &&
            edge.target === editingEdge.source)

    const updatedEdges = edges.map((edge) => {
      if (!matchEdge(edge)) return edge
      return {
        ...edge,
        ...(typeof nextWeight === "number" ? { weight: nextWeight } : {}),
        ...(trimmedLabel ? { label: trimmedLabel } : {}),
        ...(typeof nextWeight !== "number" ? { weight: undefined } : {}),
        ...(!trimmedLabel ? { label: undefined } : {}),
      }
    })

    actions.setEdges(updatedEdges)
    setEditingEdge(null)
    setEdgeEditError(null)
  }

  const handleDeleteConfirm = () => {
    if (!pendingDelete) return
    if (pendingDelete.type === "node") {
      actions.removeNode(pendingDelete.id)
    } else {
      actions.removeEdge(pendingDelete.source, pendingDelete.target)
    }
    setDeleteConfirmOpen(false)
    setPendingDelete(null)
  }

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full"
      onContextMenu={(e) => e.preventDefault()}
    >
      <canvas
        ref={canvasRef}
        className="focus-visible:ring-primary focus-visible:ring-offset-background h-full w-full rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        style={{
          touchAction: "none",
          cursor: dragging
            ? "grabbing"
            : mode === "delete"
              ? "not-allowed"
              : mode === "draw"
                ? "crosshair"
                : mode === "edit"
                  ? "text"
                  : "grab",
        }}
        tabIndex={0}
        role="region"
        aria-label="Graph canvas. Use Tab to cycle nodes and arrow keys to move focused node."
        aria-keyshortcuts="Tab,Shift+Tab,ArrowUp,ArrowDown,ArrowLeft,ArrowRight"
        aria-describedby="graph-canvas-keyboard-help"
        onFocus={handleCanvasFocus}
        onKeyDown={handleCanvasKeyDown}
        onPointerDown={handleCanvasPointerDown}
        onPointerMove={handleCanvasPointerMove}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={handleCanvasPointerCancel}
      />
      <p id="graph-canvas-keyboard-help" className="sr-only">
        Tab and Shift plus Tab cycle nodes. Arrow keys move focused node. In
        force or config mode, space toggles fixed state. In edit mode, Enter
        starts label editing.
      </p>
      <GraphMinimap
        compact={!!isMobile}
        className="top-3 right-3 bottom-auto"
      />
      <GraphEmptyState />
      {editingNode !== null && (
        <div
          className="fixed z-50 flex flex-col gap-1"
          style={{ left: editPos.x - 70, top: editPos.y }}
        >
          <input
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleEditSubmit()
              if (e.key === "Escape") setEditingNode(null)
            }}
            onBlur={handleEditSubmit}
            className="border-border bg-background text-foreground w-28 rounded-md border px-2 py-1 text-center text-sm shadow-md"
            autoFocus
          />
          {mode === "edit" && nodes.length > 1 && (
            <div className="border-border bg-background flex flex-wrap gap-1 rounded-md border p-1 shadow-md">
              {nodes
                .filter((n) => n.id !== editingNode)
                .slice(0, 8)
                .map((node) => (
                  <button
                    key={node.id}
                    onClick={() => setEditValue(node.label)}
                    className="bg-secondary text-secondary-foreground hover:bg-accent focus-visible:ring-primary rounded px-2 py-0.5 text-xs font-medium outline-none focus-visible:ring-2"
                  >
                    {node.label}
                  </button>
                ))}
            </div>
          )}
        </div>
      )}
      {editingEdge !== null && (
        <div
          className="bg-background fixed z-50 flex w-56 flex-col gap-2 rounded-md border p-2 shadow-md"
          style={{ left: editPos.x - 110, top: editPos.y }}
        >
          <div className="text-xs font-medium">Edit Edge Metadata</div>
          <Input
            type="text"
            value={edgeWeightValue}
            onChange={(e) => {
              setEdgeWeightValue(e.target.value)
              if (edgeEditError) setEdgeEditError(null)
            }}
            placeholder="Weight (optional)"
            className="h-8 text-xs"
            onKeyDown={(e) => {
              if (e.key === "Enter") handleEdgeEditSubmit()
              if (e.key === "Escape") {
                setEditingEdge(null)
                setEdgeEditError(null)
              }
            }}
          />
          <Input
            type="text"
            value={edgeLabelValue}
            onChange={(e) => setEdgeLabelValue(e.target.value)}
            placeholder="Label (optional)"
            className="h-8 text-xs"
            onKeyDown={(e) => {
              if (e.key === "Enter") handleEdgeEditSubmit()
              if (e.key === "Escape") {
                setEditingEdge(null)
                setEdgeEditError(null)
              }
            }}
          />
          {edgeEditError && (
            <div className="text-destructive text-[11px]">{edgeEditError}</div>
          )}
          <div className="flex gap-2">
            <Button
              size="sm"
              className="h-8 flex-1"
              onClick={handleEdgeEditSubmit}
            >
              Save
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-8 flex-1"
              onClick={() => {
                setEditingEdge(null)
                setEdgeEditError(null)
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
      <AlertDialogHelper
        open={deleteConfirmOpen}
        setOpen={(open) => {
          setDeleteConfirmOpen(open)
          if (!open) setPendingDelete(null)
        }}
        title={pendingDelete?.type === "node" ? "Delete node?" : "Delete edge?"}
        description={
          pendingDelete?.type === "node"
            ? pendingDelete.connectedEdges > 0
              ? `Node "${pendingDelete.label}" and ${pendingDelete.connectedEdges} connected edge(s) will be removed.`
              : `Node "${pendingDelete.label}" will be removed.`
            : pendingDelete
              ? `Edge ${pendingDelete.source} -> ${pendingDelete.target} will be removed.`
              : "This action cannot be undone."
        }
        func={handleDeleteConfirm}
      />
    </div>
  )
}
