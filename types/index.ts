import type {
  GraphConfig,
  GraphDirection,
  GraphEdge,
  GraphIndexMode,
  GraphMutationOptions,
  GraphNode,
  GraphStoreListener,
  QTCell,
  ShareableGraphState,
  ValidationIssue,
} from "@coreify/graph"
import type { LucideIcon } from "lucide-react"

export type IndexMode = GraphIndexMode
export type InteractionMode = "force" | "draw" | "edit" | "delete" | "config"

export interface GraphState {
  nodes: GraphNode[]
  edges: GraphEdge[]
  direction: GraphDirection
  indexMode: IndexMode
  mode: InteractionMode
  config: GraphConfig
  customLabels: Record<string, string>
  canvasSize: { width: number; height: number }
  searchQuery: string
  searchMatches: string[]
  searchEdgeMatches: string[]
  focusedNodeId: string | null
}

export type GraphSnapshot = Pick<
  GraphState,
  "nodes" | "edges" | "customLabels" | "config"
>

export type {
  GraphConfig,
  GraphDirection,
  GraphEdge,
  GraphMutationOptions,
  GraphNode,
  GraphStoreListener,
  QTCell,
  ShareableGraphState,
  ValidationIssue,
}

export type GraphConfigCommandKey =
  | "fix-all"
  | "unfix-all"
  | "arrange-layered"
  | "arrange-circular"
  | "arrange-grid"

export interface GraphRightPanelCommandItem {
  key: GraphConfigCommandKey
  name: string
  description: string
  command: () => void
}

export type GraphPendingDelete =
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

export interface GraphEditingEdge {
  source: string
  target: string
}

export interface GraphEdgeSegment {
  edge: GraphEdge
  src: GraphNode
  tgt: GraphNode
}

export interface ResolvedCanvasColors {
  nodeBackground: string
  nodeColor: string
  edgeColor: string
  labelColor: string
  focusColor: string
}

export interface HeroGraphNode {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  radius: number
}

export interface HeroGraphEdge {
  from: number
  to: number
}

export interface BeforeInstallPromptEvent extends Event {
  readonly platforms?: string[]
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed"
    platform: string
  }>
  prompt: () => Promise<void>
}

export type HomeFeature = {
  icon: LucideIcon
  title: string
  description: string
}

export type DemoSeedNode = { id: number; x: number; y: number; label: string }

export type DemoSeedEdge = {
  from: number
  to: number
  weight?: number
  label?: string
}

export type HomeToolbarPreviewMode = {
  icon: LucideIcon
  label: string
  active: boolean
}
