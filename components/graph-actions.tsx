"use client"

import { Code2, Download } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { useGraphStore } from "@/lib/graph-store"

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

export function GraphActions() {
  const { nodes, edges, direction, config } = useGraphStore()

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

    edges.forEach((edge) => {
      const src = nodes.find((n) => n.id === edge.source)
      const tgt = nodes.find((n) => n.id === edge.target)
      if (!src || !tgt) return

      ctx.beginPath()
      ctx.strokeStyle = resolveColor(config.edgeColor)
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
        ctx.fillStyle = resolveColor(config.edgeColor)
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
    })

    nodes.forEach((node) => {
      ctx.beginPath()
      ctx.arc(node.x, node.y, config.nodeRadius, 0, Math.PI * 2)
      ctx.fillStyle = resolveColor(config.nodeBackground)
      ctx.fill()
      ctx.strokeStyle = resolveColor(config.nodeColor)
      ctx.lineWidth = node.fixed ? 6 : 2
      ctx.stroke()

      ctx.fillStyle = resolveColor(config.nodeColor)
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
          `<line x1="${src.x}" y1="${src.y}" x2="${tgt.x}" y2="${tgt.y}" stroke="${resolveColor(config.edgeColor)}" stroke-width="1.5"/>`
        )
        svgParts.push(
          `<polygon points="${ax},${ay} ${ax - arrowLen * Math.cos(angle - Math.PI / 7)},${ay - arrowLen * Math.sin(angle - Math.PI / 7)} ${ax - arrowLen * Math.cos(angle + Math.PI / 7)},${ay - arrowLen * Math.sin(angle + Math.PI / 7)}" fill="${resolveColor(config.edgeColor)}"/>`
        )
      } else {
        svgParts.push(
          `<line x1="${src.x}" y1="${src.y}" x2="${tgt.x}" y2="${tgt.y}" stroke="${resolveColor(config.edgeColor)}" stroke-width="1.5"/>`
        )
      }
    })

    nodes.forEach((node) => {
      svgParts.push(
        `<circle cx="${node.x}" cy="${node.y}" r="${config.nodeRadius}" fill="${resolveColor(config.nodeBackground)}" stroke="${resolveColor(config.nodeColor)}" stroke-width="${node.fixed ? 6 : 2}"/>`
      )
      svgParts.push(
        `<text x="${node.x}" y="${node.y}" text-anchor="middle" dominant-baseline="central" fill="${resolveColor(config.nodeColor)}" font-size="${Math.max(12, config.nodeRadius * 0.6)}" font-family="sans-serif">${node.label}</text>`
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

  const isEmpty = nodes.length === 0

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <Button
        variant="outline"
        size="sm"
        className="min-h-11 flex-1 gap-2 md:min-h-0"
        onClick={handleDownloadPNG}
        disabled={isEmpty}
      >
        <Download className="h-4 w-4" />
        PNG
      </Button>
      <Button
        variant="outline"
        size="sm"
        className="min-h-11 flex-1 gap-2 md:min-h-0"
        onClick={handleGenerateMarkup}
        disabled={isEmpty}
      >
        <Code2 className="h-4 w-4" />
        SVG
      </Button>
    </div>
  )
}
