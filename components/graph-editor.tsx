"use client"

import * as React from "react"
import { Config } from "@/config"

import type { GraphState } from "@/lib/graph-store"
import { graphStore } from "@/lib/graph-store"
import { useIsDesktop, useIsMobile } from "@/hooks/use-mobile"
import { DesktopLayout } from "@/components/layouts/desktop-layout"
import { MobileLayout } from "@/components/layouts/mobile-layout"
import { TabletLayout } from "@/components/layouts/tablet-layout"

const STORAGE_KEY = Config.keys.storageKey

type PersistedGraphState = Pick<
  GraphState,
  "nodes" | "edges" | "direction" | "indexMode" | "config" | "customLabels"
>

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  const tag = target.tagName
  return (
    target.isContentEditable ||
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT"
  )
}

function isPersistedGraphState(value: unknown): value is PersistedGraphState {
  if (!value || typeof value !== "object") return false
  const candidate = value as Record<string, unknown>
  return (
    Array.isArray(candidate.nodes) &&
    Array.isArray(candidate.edges) &&
    typeof candidate.direction === "string" &&
    typeof candidate.indexMode === "string" &&
    !!candidate.config &&
    typeof candidate.config === "object" &&
    !!candidate.customLabels &&
    typeof candidate.customLabels === "object"
  )
}

function seedDefaultGraph() {
  const nodes = [
    { id: "0", label: "0", x: 180, y: 140, vx: 0, vy: 0, fixed: false },
    { id: "1", label: "1", x: 320, y: 120, vx: 0, vy: 0, fixed: false },
    { id: "2", label: "2", x: 470, y: 170, vx: 0, vy: 0, fixed: false },
    { id: "3", label: "3", x: 540, y: 300, vx: 0, vy: 0, fixed: false },
    { id: "4", label: "4", x: 470, y: 430, vx: 0, vy: 0, fixed: false },
    { id: "5", label: "5", x: 320, y: 480, vx: 0, vy: 0, fixed: false },
    { id: "6", label: "6", x: 180, y: 430, vx: 0, vy: 0, fixed: false },
    { id: "7", label: "7", x: 110, y: 300, vx: 0, vy: 0, fixed: false },
  ]
  const edges = [
    { source: "0", target: "1", weight: 2, label: "a" },
    { source: "1", target: "2", weight: 3, label: "b" },
    { source: "2", target: "3", weight: 1, label: "c" },
    { source: "3", target: "4", weight: 4, label: "d" },
    { source: "4", target: "5", weight: 2, label: "e" },
    { source: "5", target: "6", weight: 5, label: "f" },
    { source: "6", target: "7", weight: 2, label: "g" },
    { source: "7", target: "0", weight: 3, label: "h" },
    { source: "0", target: "4", weight: 6, label: "x" },
    { source: "1", target: "5", weight: 2, label: "y" },
    { source: "2", target: "6", weight: 4, label: "z" },
  ]
  graphStore.setState({ nodes, edges })
}

export function GraphEditor() {
  const isMobile = useIsMobile()
  const isDesktop = useIsDesktop()
  const [leftOpen, setLeftOpen] = React.useState(false)
  const [rightOpen, setRightOpen] = React.useState(false)
  const [actionsOpen, setActionsOpen] = React.useState(false)

  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    const persistNow = () => {
      const state = graphStore.getState()
      const payload: PersistedGraphState = {
        nodes: state.nodes,
        edges: state.edges,
        direction: state.direction,
        indexMode: state.indexMode,
        config: state.config,
        customLabels: state.customLabels,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    }
    const schedulePersist = () => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(persistNow, 250)
    }

    let restored = false
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as unknown
        if (isPersistedGraphState(parsed)) {
          graphStore.setState({ ...parsed, mode: "force" })
          restored = true
        }
      }
    } catch {
      restored = false
    }

    const hasSavedGraph =
      graphStore.getState().nodes.length > 0 ||
      graphStore.getState().edges.length > 0

    if (!hasSavedGraph) {
      seedDefaultGraph()
    }

    // Keep storage in sync even when there was no user action yet.
    persistNow()

    const unsubscribe = graphStore.subscribe(schedulePersist)
    window.addEventListener("pagehide", persistNow)

    return () => {
      if (timer) clearTimeout(timer)
      persistNow()
      unsubscribe()
      window.removeEventListener("pagehide", persistNow)
    }
  }, [])

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return

      const key = e.key.toLowerCase()
      const hasMeta = e.metaKey || e.ctrlKey

      if (hasMeta && key === "z") {
        e.preventDefault()
        if (e.shiftKey) {
          graphStore.redo()
        } else {
          graphStore.undo()
        }
        return
      }

      if (hasMeta || e.altKey || e.shiftKey) return

      if (key === "v") {
        graphStore.setState({ mode: "force" })
      } else if (key === "d") {
        graphStore.setState({ mode: "draw" })
      } else if (key === "e") {
        graphStore.setState({ mode: "edit" })
      } else if (key === "x") {
        graphStore.setState({ mode: "delete" })
      } else if (key === "c") {
        graphStore.setState({ mode: "config" })
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  if (isMobile === undefined || isDesktop === undefined) return null

  if (isMobile) {
    return (
      <MobileLayout
        leftOpen={leftOpen}
        setLeftOpen={setLeftOpen}
        rightOpen={rightOpen}
        setRightOpen={setRightOpen}
        actionsOpen={actionsOpen}
        setActionsOpen={setActionsOpen}
      />
    )
  }

  if (!isDesktop) {
    return <TabletLayout rightOpen={rightOpen} setRightOpen={setRightOpen} />
  }

  return <DesktopLayout />
}
