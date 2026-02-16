"use client"

import * as React from "react"
import { Check, Code2, Download, Share2 } from "lucide-react"

import {
  buildShareUrl,
  encodeGraphStateForShare,
  type ShareableGraphState,
} from "@/lib/graph-share"
import { useGraphStore } from "@/lib/graph-store"
import { Button } from "@/components/ui/button"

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

export function GraphActions() {
  const {
    nodes,
    edges,
    direction,
    indexMode,
    config,
    customLabels,
    showMinimap,
  } = useGraphStore()
  const [shareStatus, setShareStatus] = React.useState<
    "idle" | "copied" | "error"
  >("idle")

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
      ctx.font = `${Math.max(12, config.nodeRadius * 0.6)}px sans-serif`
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
        `<text x="${node.x}" y="${node.y}" text-anchor="middle" dominant-baseline="central" fill="${labelColor}" font-size="${Math.max(12, config.nodeRadius * 0.6)}" font-family="sans-serif">${node.label}</text>`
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
    try {
      const payload: ShareableGraphState = {
        nodes,
        edges,
        direction,
        indexMode,
        config,
        customLabels,
        showMinimap,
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
    showMinimap,
    copyText,
  ])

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
