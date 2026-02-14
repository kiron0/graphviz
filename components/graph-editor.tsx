"use client"

import * as React from "react"

import { graphStore } from "@/lib/graph-store"
import { useIsDesktop, useIsMobile } from "@/hooks/use-mobile"
import { DesktopLayout } from "@/components/layouts/desktop-layout"
import { MobileLayout } from "@/components/layouts/mobile-layout"
import { TabletLayout } from "@/components/layouts/tablet-layout"

export function GraphEditor() {
  const isMobile = useIsMobile()
  const isDesktop = useIsDesktop()
  const [leftOpen, setLeftOpen] = React.useState(false)
  const [rightOpen, setRightOpen] = React.useState(false)
  const [actionsOpen, setActionsOpen] = React.useState(false)

  React.useEffect(() => {
    const state = graphStore.getState()
    if (state.nodes.length === 0) {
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
