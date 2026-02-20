"use client"

import * as React from "react"
import { Check, Code2, Download, FileJson, Share2, Upload } from "lucide-react"

import {
  buildShareUrl,
  encodeGraphStateForShare,
  type ShareableGraphState,
} from "@/lib/graph-share"
import { useGraphStore } from "@/lib/graph-store"
import {
  type GraphConfig,
  type GraphDirection,
  type GraphEdge,
  type GraphNode,
  type IndexMode,
} from "@/lib/graph-types"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { AlertDialogHelper } from "@/components/alert-dialog-helper"
import { DialogHelper } from "@/components/dialog-helper"

function computeBounds(nodes: { x: number; y: number }[], padding: number) {
  if (nodes.length === 0) return { minX: 0, minY: 0, w: 600, h: 500 }
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity
  for (const n of nodes) {
    if (n.x < minX) minX = n.x
    if (n.y < minY) minY = n.y
    if (n.x > maxX) maxX = n.x
    if (n.y > maxY) maxY = n.y
  }
  minX -= padding
  minY -= padding
  maxX += padding
  maxY += padding
  return { minX, minY, w: maxX - minX, h: maxY - minY }
}

function getEdgeMetaText(edge: { weight?: number; label?: string }) {
  const label = edge.label?.trim()
  const hasWeight =
    typeof edge.weight === "number" && Number.isFinite(edge.weight)
  if (label && hasWeight) return `${label}:${edge.weight}`
  if (label) return label
  if (hasWeight) return `w:${edge.weight}`
  return ""
}

function escapeXml(input: string) {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

const HEX_COLOR_RE = /^#[\da-fA-F]{6}$/

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value)
}

function validateImportedState(
  value: unknown
): { ok: true; data: ShareableGraphState } | { ok: false; error: string } {
  if (!isPlainObject(value)) {
    return { ok: false, error: "Root JSON must be an object." }
  }

  const { nodes, edges, direction, indexMode, config, customLabels, canvasSize } =
    value

  if (!Array.isArray(nodes)) {
    return { ok: false, error: "`nodes` must be an array." }
  }
  if (!Array.isArray(edges)) {
    return { ok: false, error: "`edges` must be an array." }
  }
  if (direction !== "directed" && direction !== "undirected") {
    return {
      ok: false,
      error: "`direction` must be `directed` or `undirected`.",
    }
  }
  if (
    indexMode !== "0-index" &&
    indexMode !== "1-index" &&
    indexMode !== "custom"
  ) {
    return {
      ok: false,
      error: "`indexMode` must be `0-index`, `1-index`, or `custom`.",
    }
  }
  if (!isPlainObject(config)) {
    return { ok: false, error: "`config` must be an object." }
  }
  if (!isPlainObject(customLabels)) {
    return { ok: false, error: "`customLabels` must be an object." }
  }

  let parsedCanvasSize: { width: number; height: number } | undefined
  if (canvasSize !== undefined) {
    if (!isPlainObject(canvasSize)) {
      return {
        ok: false,
        error: "`canvasSize` must be an object with non-negative width/height.",
      }
    }
    const w = (canvasSize as Record<string, unknown>).width
    const h = (canvasSize as Record<string, unknown>).height
    if (
      typeof w !== "number" ||
      !Number.isFinite(w) ||
      w < 0 ||
      typeof h !== "number" ||
      !Number.isFinite(h) ||
      h < 0
    ) {
      return {
        ok: false,
        error: "`canvasSize` must be an object with non-negative width/height.",
      }
    }
    parsedCanvasSize = {
      width: Math.round(w),
      height: Math.round(h),
    }
  }
  const parsedNodes: GraphNode[] = []
  const idSet = new Set<string>()
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i]
    if (!isPlainObject(n)) {
      return { ok: false, error: `nodes[${i}] must be an object.` }
    }
    const { id, label, x, y, vx, vy, fixed } = n
    if (typeof id !== "string" || !id.trim()) {
      return { ok: false, error: `nodes[${i}].id must be a non-empty string.` }
    }
    if (idSet.has(id)) {
      return { ok: false, error: `Duplicate node id: ${id}` }
    }
    if (typeof label !== "string") {
      return { ok: false, error: `nodes[${i}].label must be a string.` }
    }
    if (
      ![x, y, vx, vy].every(
        (num) => typeof num === "number" && Number.isFinite(num)
      )
    ) {
      return { ok: false, error: `nodes[${i}] has invalid numeric fields.` }
    }
    if (typeof fixed !== "boolean") {
      return { ok: false, error: `nodes[${i}].fixed must be boolean.` }
    }
    idSet.add(id)
    parsedNodes.push({
      id,
      label,
      x: Number(x),
      y: Number(y),
      vx: Number(vx),
      vy: Number(vy),
      fixed,
    })
  }

  const parsedEdges: GraphEdge[] = []
  for (let i = 0; i < edges.length; i++) {
    const e = edges[i]
    if (!isPlainObject(e)) {
      return { ok: false, error: `edges[${i}] must be an object.` }
    }
    const { source, target, weight, label } = e
    if (typeof source !== "string" || typeof target !== "string") {
      return { ok: false, error: `edges[${i}] source/target must be strings.` }
    }
    if (!idSet.has(source) || !idSet.has(target)) {
      return {
        ok: false,
        error: `edges[${i}] references unknown node id(s): ${source}, ${target}.`,
      }
    }
    if (
      weight !== undefined &&
      (typeof weight !== "number" || !Number.isFinite(weight))
    ) {
      return { ok: false, error: `edges[${i}].weight must be a finite number.` }
    }
    if (label !== undefined && typeof label !== "string") {
      return {
        ok: false,
        error: `edges[${i}].label must be a string if provided.`,
      }
    }
    parsedEdges.push({
      source,
      target,
      ...(weight !== undefined ? { weight } : {}),
      ...(label !== undefined ? { label } : {}),
    })
  }

  for (const [key, val] of Object.entries(customLabels)) {
    if (typeof val !== "string") {
      return { ok: false, error: `customLabels.${key} must be a string.` }
    }
  }

  const cfg = config as Record<string, unknown>
  const radius = cfg.nodeRadius
  const edgeLen = cfg.edgeIdealLength
  const nodeBackground = cfg.nodeBackground
  const nodeColor = cfg.nodeColor
  const edgeColor = cfg.edgeColor
  const labelColor = cfg.labelColor

  if (
    typeof radius !== "number" ||
    !Number.isFinite(radius) ||
    typeof edgeLen !== "number" ||
    !Number.isFinite(edgeLen)
  ) {
    return {
      ok: false,
      error:
        "`config.nodeRadius` and `config.edgeIdealLength` must be finite numbers.",
    }
  }

  const colors = {
    nodeBackground,
    nodeColor,
    edgeColor,
    labelColor,
  }
  for (const [name, val] of Object.entries(colors)) {
    if (typeof val !== "string" || !HEX_COLOR_RE.test(val)) {
      return {
        ok: false,
        error: `config.${name} must be HEX color like #1a2b3c.`,
      }
    }
  }

  const parsedConfig: GraphConfig = {
    nodeRadius: Math.min(60, Math.max(10, Math.round(radius))),
    edgeIdealLength: Math.min(300, Math.max(30, Math.round(edgeLen))),
    nodeBackground: String(nodeBackground),
    nodeColor: String(nodeColor),
    edgeColor: String(edgeColor),
    labelColor: String(labelColor),
  }

  return {
    ok: true,
    data: {
      nodes: parsedNodes,
      edges: parsedEdges,
      direction: direction as GraphDirection,
      indexMode: indexMode as IndexMode,
      config: parsedConfig,
      customLabels: customLabels as Record<string, string>,
      ...(parsedCanvasSize ? { canvasSize: parsedCanvasSize } : {}),
    },
  }
}

export function GraphActions() {
  const {
    nodes,
    edges,
    direction,
    indexMode,
    config,
    customLabels,
    canvasSize,
    actions,
  } = useGraphStore()
  const [shareStatus, setShareStatus] = React.useState<
    "idle" | "copied" | "error"
  >("idle")
  const [importOpen, setImportOpen] = React.useState(false)
  const [importText, setImportText] = React.useState("")
  const [importError, setImportError] = React.useState<string | null>(null)
  const [isDragOverImport, setIsDragOverImport] = React.useState(false)
  const importFileInputRef = React.useRef<HTMLInputElement | null>(null)

  const resolveColor = React.useCallback((color: string) => {
    if (typeof window === "undefined") return color
    if (color.startsWith("var(")) {
      const varName = color.match(/var\(([^)]+)\)/)?.[1]
      if (varName) {
        const style = getComputedStyle(document.documentElement)
        return style.getPropertyValue(varName).trim() || color
      }
    }
    return color
  }, [])

  const normalizeToHex = React.useCallback(
    (inputColor: string) => {
      const resolved = resolveColor(inputColor)
      const canvas = document.createElement("canvas")
      canvas.width = 1
      canvas.height = 1
      const ctx = canvas.getContext("2d", { willReadFrequently: true })
      if (!ctx) return resolved
      ctx.fillStyle = "#000000"
      ctx.fillStyle = resolved
      ctx.fillRect(0, 0, 1, 1)
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
      const toHex = (n: number) => n.toString(16).padStart(2, "0")
      return `#${toHex(r)}${toHex(g)}${toHex(b)}`
    },
    [resolveColor]
  )

  const handleDownloadPNG = React.useCallback(() => {
    if (nodes.length === 0) return

    const pad = config.nodeRadius + 20
    const { minX, minY, w, h } = computeBounds(nodes, pad)

    const dpr = window.devicePixelRatio || 1
    const tempCanvas = document.createElement("canvas")
    tempCanvas.width = w * dpr
    tempCanvas.height = h * dpr
    const ctx = tempCanvas.getContext("2d")
    if (!ctx) return

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.fillStyle = resolveColor("var(--background)")
    ctx.fillRect(0, 0, w, h)

    ctx.translate(-minX, -minY)

    const edgeColor = resolveColor(config.edgeColor)
    const labelColor = resolveColor(config.labelColor)
    const backgroundColor = resolveColor("var(--background)")
    edges.forEach((edge) => {
      const src = nodes.find((n) => n.id === edge.source)
      const tgt = nodes.find((n) => n.id === edge.target)
      if (!src || !tgt) return

      ctx.beginPath()
      ctx.strokeStyle = edgeColor
      ctx.lineWidth = 1.5
      ctx.moveTo(src.x, src.y)
      ctx.lineTo(tgt.x, tgt.y)
      ctx.stroke()

      if (direction === "directed") {
        const angle = Math.atan2(tgt.y - src.y, tgt.x - src.x)
        const dx = tgt.x - src.x
        const dy = tgt.y - src.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        const r = config.nodeRadius
        const ratio = (dist - r) / dist
        const ax = src.x + dx * ratio
        const ay = src.y + dy * ratio
        const arrowLen = 12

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

      const metaText = getEdgeMetaText(edge)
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
        ctx.fillStyle = backgroundColor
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
      ctx.beginPath()
      ctx.arc(node.x, node.y, config.nodeRadius, 0, Math.PI * 2)
      ctx.fillStyle = resolveColor(config.nodeBackground)
      ctx.fill()
      ctx.strokeStyle = resolveColor(config.nodeColor)
      ctx.lineWidth = node.fixed ? 6 : 2
      ctx.stroke()

      ctx.fillStyle = labelColor
      ctx.font = `600 ${Math.max(12, config.nodeRadius * 0.6)}px sans-serif`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillText(node.label, node.x, node.y)
    })

    const link = document.createElement("a")
    link.download = "graph.png"
    link.href = tempCanvas.toDataURL("image/png")
    link.click()
  }, [nodes, edges, direction, config, resolveColor])

  const handleGenerateMarkup = React.useCallback(() => {
    if (nodes.length === 0) return

    const pad = config.nodeRadius + 20
    const { minX, minY, w, h } = computeBounds(nodes, pad)

    const svgParts: string[] = []
    svgParts.push(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${minX} ${minY} ${w} ${h}">`
    )
    svgParts.push(
      `<rect x="${minX}" y="${minY}" width="${w}" height="${h}" fill="${resolveColor("var(--background)")}"/>`
    )

    const edgeColor = resolveColor(config.edgeColor)
    const labelColor = resolveColor(config.labelColor)
    edges.forEach((edge) => {
      const src = nodes.find((n) => n.id === edge.source)
      const tgt = nodes.find((n) => n.id === edge.target)
      if (!src || !tgt) return

      if (direction === "directed") {
        const angle = Math.atan2(tgt.y - src.y, tgt.x - src.x)
        const dx = tgt.x - src.x
        const dy = tgt.y - src.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        const r = config.nodeRadius
        const ratio = (dist - r) / dist
        const ax = src.x + dx * ratio
        const ay = src.y + dy * ratio
        const arrowLen = 12

        svgParts.push(
          `<line x1="${src.x}" y1="${src.y}" x2="${tgt.x}" y2="${tgt.y}" stroke="${edgeColor}" stroke-width="1.5"/>`
        )
        svgParts.push(
          `<polygon points="${ax},${ay} ${ax - arrowLen * Math.cos(angle - Math.PI / 7)},${ay - arrowLen * Math.sin(angle - Math.PI / 7)} ${ax - arrowLen * Math.cos(angle + Math.PI / 7)},${ay - arrowLen * Math.sin(angle + Math.PI / 7)}" fill="${edgeColor}"/>`
        )
      } else {
        svgParts.push(
          `<line x1="${src.x}" y1="${src.y}" x2="${tgt.x}" y2="${tgt.y}" stroke="${edgeColor}" stroke-width="1.5"/>`
        )
      }

      const metaText = getEdgeMetaText(edge)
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

        svgParts.push(
          `<text x="${textX}" y="${textY}" text-anchor="middle" dominant-baseline="central" fill="${labelColor}" font-size="11" font-family="sans-serif">${escapeXml(metaText)}</text>`
        )
      }
    })

    nodes.forEach((node) => {
      svgParts.push(
        `<circle cx="${node.x}" cy="${node.y}" r="${config.nodeRadius}" fill="${resolveColor(config.nodeBackground)}" stroke="${resolveColor(config.nodeColor)}" stroke-width="${node.fixed ? 6 : 2}"/>`
      )
      svgParts.push(
        `<text x="${node.x}" y="${node.y}" text-anchor="middle" dominant-baseline="central" fill="${labelColor}" font-size="${Math.max(12, config.nodeRadius * 0.6)}" font-family="sans-serif" font-weight="600">${node.label}</text>`
      )
    })

    svgParts.push("</svg>")
    const svgContent = svgParts.join("\n")

    const blob = new Blob([svgContent], { type: "image/svg+xml" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.download = "graph.svg"
    link.href = url
    link.click()
    URL.revokeObjectURL(url)
  }, [nodes, edges, direction, config, resolveColor])

  const copyText = React.useCallback(async (text: string) => {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return
    }

    const input = document.createElement("textarea")
    input.value = text
    input.setAttribute("readonly", "")
    input.style.position = "absolute"
    input.style.left = "-9999px"
    document.body.appendChild(input)
    input.select()
    const ok = document.execCommand("copy")
    document.body.removeChild(input)
    if (!ok) throw new Error("Copy failed")
  }, [])

  const handleCopyShareLink = React.useCallback(async () => {
    if (isEmpty) return
    try {
      const payload: ShareableGraphState = {
        nodes,
        edges,
        direction,
        indexMode,
        config,
        customLabels,
        ...(canvasSize.width > 0 && canvasSize.height > 0
          ? { canvasSize }
          : {}),
      }
      const encoded = encodeGraphStateForShare(payload)
      const shareUrl = buildShareUrl(window.location.href, encoded)
      await copyText(shareUrl)
      setShareStatus("copied")
    } catch {
      setShareStatus("error")
    }
  }, [
    nodes,
    edges,
    direction,
    indexMode,
    config,
    customLabels,
    canvasSize,
    copyText,
  ])

  const handleExportJSON = React.useCallback(() => {
    if (isEmpty) return
    const payload: ShareableGraphState = {
      nodes,
      edges,
      direction,
      indexMode,
      config: {
        ...config,
        nodeBackground: normalizeToHex(config.nodeBackground),
        nodeColor: normalizeToHex(config.nodeColor),
        edgeColor: normalizeToHex(config.edgeColor),
        labelColor: normalizeToHex(config.labelColor),
      },
      customLabels,
      ...(canvasSize.width > 0 && canvasSize.height > 0
        ? { canvasSize }
        : {}),
    }
    const json = JSON.stringify(payload, null, 2)
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "graph.json"
    link.click()
    URL.revokeObjectURL(url)
  }, [
    nodes,
    edges,
    direction,
    indexMode,
    config,
    customLabels,
    canvasSize,
    normalizeToHex,
  ])

  const loadImportFile = React.useCallback(async (file: File) => {
    const looksLikeJson =
      file.type === "application/json" ||
      file.name.toLowerCase().endsWith(".json")
    if (!looksLikeJson) {
      setImportError("Please drop/select a valid .json file.")
      return
    }
    try {
      const text = await file.text()
      setImportText(text)
      setImportError(null)
    } catch {
      setImportError("Failed to read JSON file.")
    }
  }, [])

  const handleImportFile = React.useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return
      await loadImportFile(file)
      e.target.value = ""
    },
    [loadImportFile]
  )

  const handleImportDragOver = React.useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      if (!isDragOverImport) setIsDragOverImport(true)
    },
    [isDragOverImport]
  )

  const handleImportDragLeave = React.useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragOverImport(false)
    },
    []
  )

  const handleImportDrop = React.useCallback(
    async (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragOverImport(false)
      const file = e.dataTransfer.files?.[0]
      if (!file) return
      await loadImportFile(file)
    },
    [loadImportFile]
  )

  const handleImportJSON = React.useCallback(() => {
    setImportError(null)
    let parsed: unknown
    try {
      parsed = JSON.parse(importText)
    } catch {
      setImportError("Invalid JSON format.")
      return
    }

    const validated = validateImportedState(parsed)
    if (!validated.ok) {
      setImportError(validated.error)
      return
    }

    const data = validated.data
    actions.setState(
      {
        nodes: data.nodes,
        edges: data.edges,
        direction: data.direction,
        indexMode: data.indexMode,
        config: data.config,
        customLabels: data.customLabels,
        ...(data.canvasSize ? { canvasSize: data.canvasSize } : {}),
      },
      { recordHistory: true }
    )
    setImportOpen(false)
    setImportText("")
  }, [importText, actions])

  React.useEffect(() => {
    if (shareStatus === "idle") return
    const timer = setTimeout(() => setShareStatus("idle"), 2000)
    return () => clearTimeout(timer)
  }, [shareStatus])

  const isEmpty = nodes.length === 0

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Button
        variant="secondary"
        className="flex-1 sm:col-span-2"
        onClick={handleCopyShareLink}
        disabled={isEmpty}
      >
        {shareStatus === "copied" ? (
          <Check className="h-4 w-4" />
        ) : (
          <Share2 className="h-4 w-4" />
        )}
        {shareStatus === "copied"
          ? "Copied"
          : shareStatus === "error"
            ? "Copy failed"
            : "Share Link"}
      </Button>
      <Button
        variant="secondary"
        className="flex-1 gap-2"
        onClick={handleDownloadPNG}
        disabled={isEmpty}
      >
        <Download className="h-4 w-4" />
        PNG
      </Button>
      <Button
        variant="secondary"
        className="flex-1 gap-2"
        onClick={handleGenerateMarkup}
        disabled={isEmpty}
      >
        <Code2 className="h-4 w-4" />
        SVG
      </Button>
      <AlertDialogHelper
        title="Export JSON"
        description="Export graph as JSON. This will download a file to your computer."
        func={handleExportJSON}
        disabled={isEmpty}
        trigger={
          <Button variant="secondary" disabled={isEmpty} className="w-full">
            <FileJson className="h-4 w-4" />
            Export
          </Button>
        }
      />
      <DialogHelper
        title="Import JSON"
        description="Paste graph JSON or upload a .json file. Config colors must be HEX format (#RRGGBB). This will import the graph into the current session."
        open={importOpen}
        setOpen={(open) => {
          setImportOpen(open)
          if (!open) {
            setImportError(null)
            setIsDragOverImport(false)
          }
        }}
        className="max-w-4xl"
        trigger={
          <Button variant="secondary" onClick={() => setImportOpen(true)}>
            <Upload className="h-4 w-4" />
            Import
          </Button>
        }
      >
        <div className="space-y-3">
          <div
            onDragOver={handleImportDragOver}
            onDragEnter={handleImportDragOver}
            onDragLeave={handleImportDragLeave}
            onDrop={handleImportDrop}
            onClick={() => importFileInputRef.current?.click()}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault()
                importFileInputRef.current?.click()
              }
            }}
            tabIndex={0}
            role="button"
            className={cn(
              "focus-visible:ring-primary flex h-32 cursor-pointer items-center justify-center rounded-md border border-dashed px-3 py-2 text-xs outline-none focus-visible:ring-2",
              isDragOverImport
                ? "border-primary bg-primary/10"
                : "border-border bg-muted/40"
            )}
          >
            Drag and drop a `.json` file here, or click to browse
          </div>
          <Input
            ref={importFileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <Textarea
            value={importText}
            onChange={(e) => {
              setImportText(e.target.value)
              if (importError) setImportError(null)
            }}
            placeholder="Paste JSON here..."
            className="h-56 resize-none"
          />
          {importError && (
            <div className="text-destructive text-xs">{importError}</div>
          )}
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                setImportOpen(false)
                setImportError(null)
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleImportJSON} disabled={!importText.trim()}>
              Import
            </Button>
          </div>
        </div>
      </DialogHelper>
      <span className="sr-only" aria-live="polite">
        {shareStatus === "copied"
          ? "Share link copied"
          : shareStatus === "error"
            ? "Share link copy failed"
            : ""}
      </span>
    </div>
  )
}
