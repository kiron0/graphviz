"use client"

import * as React from "react"
import { motion, useScroll, useTransform } from "framer-motion"

import { graphStore } from "@/lib/graph-store"
import type { GraphEdge, GraphNode } from "@/lib/graph-types"
import { GraphCanvas } from "@/components/pages/editor/graph-canvas"
import { GraphTextEditor } from "@/components/pages/editor/graph-text-editor"

import { ScrollReveal } from "./scroll-reveal"

const demoNodes: { id: number; x: number; y: number; label: string }[] = [
  { id: 0, x: 260, y: 55, label: "API" },
  { id: 1, x: 120, y: 130, label: "AU" },
  { id: 2, x: 260, y: 130, label: "CA" },
  { id: 3, x: 400, y: 130, label: "Q" },
  { id: 4, x: 120, y: 215, label: "DB" },
  { id: 5, x: 260, y: 215, label: "CD" },
  { id: 6, x: 400, y: 215, label: "ST" },
  { id: 7, x: 260, y: 300, label: "LG" },
]

const demoEdges: {
  from: number
  to: number
  weight?: number
  label?: string
}[] = [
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

function toGraphState() {
  const nodes: GraphNode[] = demoNodes.map((n) => ({
    id: String(n.id),
    label: n.label,
    x: n.x,
    y: n.y,
    vx: 0,
    vy: 0,
    fixed: false,
  }))
  const edges: GraphEdge[] = demoEdges.map((e) => ({
    source: String(e.from),
    target: String(e.to),
    ...(typeof e.weight === "number" ? { weight: e.weight } : {}),
    ...(e.label ? { label: e.label } : {}),
  }))
  const customLabels = Object.fromEntries(
    demoNodes.map((n) => [String(n.id), n.label])
  )
  return { nodes, edges, customLabels }
}

export function DemoArea() {
  const ref = React.useRef(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  })
  const graphY = useTransform(scrollYProgress, [0, 1], [30, -30])
  const panelY = useTransform(scrollYProgress, [0, 1], [50, -20])

  React.useEffect(() => {
    const { nodes, edges, customLabels } = toGraphState()
    graphStore.setState({
      nodes,
      edges,
      customLabels,
      indexMode: "custom",
      mode: "force",
    })
  }, [])

  return (
    <section ref={ref} className="px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <ScrollReveal className="mb-12 text-center">
          <h2 className="font-display mb-4 text-3xl font-bold md:text-4xl">
            See it in action
          </h2>
          <p className="text-muted-foreground mx-auto max-w-md">
            Model real architectures — from microservices to knowledge graphs.
          </p>
        </ScrollReveal>

        <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-3">
          <motion.div
            className="bg-card/50 border-border/40 overflow-hidden rounded-xl border p-2 lg:col-span-2"
            style={{ y: graphY }}
          >
            <div className="bg-background/50 relative h-[300px] rounded-lg sm:h-[400px]">
              <GraphCanvas disabled />
            </div>
          </motion.div>

          <motion.div className="flex flex-col gap-4" style={{ y: panelY }}>
            <div className="bg-card/50 border-border/40 flex-1 overflow-hidden rounded-xl border p-4">
              <div className="mb-3 flex items-center gap-2">
                <div className="bg-primary/60 h-2 w-2 rounded-full" />
                <span className="text-muted-foreground font-display text-xs font-medium tracking-wider uppercase">
                  Edge List
                </span>
                <span className="text-muted-foreground ml-auto text-[10px]">
                  Nodes: {demoNodes.length}
                </span>
              </div>
              <div className="h-[200px] min-h-0">
                <GraphTextEditor disabled />
              </div>
            </div>

            <div className="bg-card/50 border-border/40 rounded-xl border p-4">
              <div className="mb-3 flex items-center gap-2">
                <div className="bg-primary/60 h-2 w-2 rounded-full" />
                <span className="text-muted-foreground font-display text-xs font-medium tracking-wider uppercase">
                  Force Mode
                </span>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Drag nodes to reposition. The physics simulation adapts the
                entire layout in real time. Pin nodes to lock them in place.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default DemoArea
