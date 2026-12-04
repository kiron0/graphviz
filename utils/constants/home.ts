import type { DemoSeedEdge, DemoSeedNode, HomeFeature } from "@/types"
import { Download, Layers, PenTool, Share2, Sliders, Zap } from "lucide-react"

export const HOME_FEATURES: HomeFeature[] = [
  {
    icon: Zap,
    title: "Force-directed layout",
    description:
      "A physics simulation spreads nodes out so edges stay readable. Pin any node to hold it in place.",
  },
  {
    icon: PenTool,
    title: "Text and canvas in sync",
    description:
      "Type an edge list or draw on the canvas. Each side updates the other as you work.",
  },
  {
    icon: Download,
    title: "Import and export",
    description:
      "Save and load graphs as JSON. Export a high-resolution PNG or a vector SVG.",
  },
  {
    icon: Sliders,
    title: "Layouts and styling",
    description:
      "Set node radius, edge length, label sizes and colors. Arrange nodes in layers, a circle or a grid.",
  },
  {
    icon: Layers,
    title: "Undo and redo",
    description:
      "Up to 50 steps of history with Ctrl+Z and Shift+Ctrl+Z, so nothing you try is permanent.",
  },
  {
    icon: Share2,
    title: "Directed or undirected",
    description:
      "Switch at any time. Directed edges get arrowheads, weights and labels sit on the line.",
  },
]

export const HOME_DEMO_NODES: DemoSeedNode[] = [
  { id: 0, x: 260, y: 55, label: "API" },
  { id: 1, x: 120, y: 130, label: "AU" },
  { id: 2, x: 260, y: 130, label: "CA" },
  { id: 3, x: 400, y: 130, label: "Q" },
  { id: 4, x: 120, y: 215, label: "DB" },
  { id: 5, x: 260, y: 215, label: "CD" },
  { id: 6, x: 400, y: 215, label: "ST" },
  { id: 7, x: 260, y: 300, label: "LG" },
]

export const HOME_DEMO_EDGES: DemoSeedEdge[] = [
  { from: 0, to: 1, label: "auth" },
  { from: 0, to: 2, label: "cache" },
  { from: 0, to: 3, label: "enqueue" },
  { from: 1, to: 4, label: "query" },
  { from: 2, to: 5, label: "serve" },
  { from: 3, to: 6, label: "store" },
  { from: 4, to: 7, label: "log" },
  { from: 5, to: 7, label: "log" },
  { from: 6, to: 7, label: "log" },
]
