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
    { id: "0", label: "0", x: 250, y: 180, vx: 0, vy: 0, fixed: false },
    { id: "1", label: "1", x: 320, y: 250, vx: 0, vy: 0, fixed: false },
    { id: "2", label: "2", x: 240, y: 340, vx: 0, vy: 0, fixed: false },
    { id: "3", label: "3", x: 420, y: 360, vx: 0, vy: 0, fixed: false },
    { id: "4", label: "4", x: 400, y: 200, vx: 0, vy: 0, fixed: false },
    { id: "5", label: "5", x: 330, y: 420, vx: 0, vy: 0, fixed: false },
  ]
  const edges = [
    { source: "0", target: "2" },
    { source: "0", target: "4" },
    { source: "0", target: "5" },
    { source: "1", target: "4" },
    { source: "1", target: "5" },
    { source: "2", target: "3" },
    { source: "2", target: "4" },
    { source: "4", target: "5" },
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

    if (!restored && graphStore.getState().nodes.length === 0) {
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
