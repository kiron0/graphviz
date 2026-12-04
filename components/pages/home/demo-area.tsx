"use client"

import * as React from "react"
import type { GraphEdge, GraphNode } from "@/types"
import { graphStore, HOME_DEMO_EDGES, HOME_DEMO_NODES } from "@/utils"

import { GraphCanvas } from "@/components/pages/editor/graph-canvas"
import { GraphTextEditor } from "@/components/pages/editor/graph-text-editor"

function toGraphState() {
  const nodes: GraphNode[] = HOME_DEMO_NODES.map((n) => ({
    id: String(n.id),
    label: n.label,
    x: n.x,
    y: n.y,
    vx: 0,
    vy: 0,
    fixed: false,
  }))
  const edges: GraphEdge[] = HOME_DEMO_EDGES.map((e) => ({
    source: String(e.from),
    target: String(e.to),
    ...(typeof e.weight === "number" ? { weight: e.weight } : {}),
    ...(e.label ? { label: e.label } : {}),
  }))
  const customLabels = Object.fromEntries(
    HOME_DEMO_NODES.map((n) => [String(n.id), n.label])
  )
  return { nodes, edges, customLabels }
}

function cloneStoreState() {
  const state = graphStore.getState()
  return {
    nodes: state.nodes.map((node) => ({ ...node })),
    edges: state.edges.map((edge) => ({ ...edge })),
    customLabels: { ...state.customLabels },
    indexMode: state.indexMode,
    mode: state.mode,
    direction: state.direction,
    config: { ...state.config },
    canvasSize: { ...state.canvasSize },
    searchQuery: state.searchQuery,
    searchMatches: [...state.searchMatches],
    searchEdgeMatches: [...state.searchEdgeMatches],
    focusedNodeId: state.focusedNodeId,
  }
}

function demoConfig(
  base: ReturnType<typeof cloneStoreState>["config"],
  compact: boolean
) {
  return {
    ...base,
    nodeRadius: compact ? 15 : 20,
    edgeIdealLength: compact ? 90 : base.edgeIdealLength,
    nodeLabelFontSize: compact ? 11 : 13,
    edgeLabelFontSize: compact ? 11 : 13,
  }
}

export function DemoArea() {
  const canvasRef = React.useRef<HTMLDivElement>(null)
  const [canvasVisible, setCanvasVisible] = React.useState(false)

  React.useEffect(() => {
    const target = canvasRef.current
    if (!target) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setCanvasVisible(true)
        observer.disconnect()
      },
      { rootMargin: "400px 0px" }
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [])

  React.useEffect(() => {
    const previousState = cloneStoreState()
    const { nodes, edges, customLabels } = toGraphState()
    const query = window.matchMedia("(max-width: 639px)")
    graphStore.setState({
      nodes,
      edges,
      customLabels,
      searchQuery: "",
      searchMatches: [],
      searchEdgeMatches: [],
      focusedNodeId: null,
      indexMode: "custom",
      mode: "force",
      config: demoConfig(previousState.config, query.matches),
    })

    const onChange = (event: MediaQueryListEvent) => {
      graphStore.setState({
        config: demoConfig(previousState.config, event.matches),
      })
    }
    query.addEventListener("change", onChange)

    return () => {
      query.removeEventListener("change", onChange)
      graphStore.setState(previousState)
    }
  }, [])

  return (
    <section id="example" className="border-border scroll-mt-14 border-t">
      <div className="mx-auto w-full max-w-6xl px-6 py-16 md:py-24">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="text-3xl leading-tight font-medium tracking-[-0.02em] md:text-4xl">
              A service map in nine lines
            </h2>
            <p className="text-subtle mt-4 max-w-lg leading-relaxed">
              An API fans out to auth, cache and a queue, and every path ends at
              the log store. Edge labels name each call.
            </p>
          </div>
          <p className="text-muted-foreground text-sm">
            Read-only here. Open the editor to change it.
          </p>
        </div>
        <div className="border-border bg-background mt-10 grid overflow-hidden rounded-2xl border lg:grid-cols-[minmax(0,1fr)_280px]">
          <div
            ref={canvasRef}
            className="bg-card bg-dot-grid relative h-[320px] min-w-0 sm:h-[440px]"
          >
            {canvasVisible && <GraphCanvas disabled />}
          </div>
          <div className="border-border flex flex-col border-t p-4 lg:border-t-0 lg:border-l">
            <div className="text-muted-foreground mb-3 text-xs font-medium">
              Edge list
            </div>
            <div className="h-[260px] min-h-0 lg:h-auto lg:flex-1">
              <GraphTextEditor disabled />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
