export interface GraphNode {
  id: string
  label: string
  x: number
  y: number
  vx: number
  vy: number
  fixed: boolean
}

export interface GraphEdge {
  source: string
  target: string
  weight?: number
  label?: string
}

export type GraphDirection = "undirected" | "directed"
export type IndexMode = "0-index" | "1-index" | "custom"
export type InteractionMode = "force" | "draw" | "edit" | "delete" | "config"

export interface GraphConfig {
  nodeRadius: number
  edgeIdealLength: number
  nodeBackground: string
  nodeColor: string
  edgeColor: string
  labelColor: string
}

export const DEFAULT_CONFIG: GraphConfig = {
  nodeRadius: 19,
  edgeIdealLength: 140,
  nodeBackground: "var(--background)",
  nodeColor: "var(--foreground)",
  edgeColor: "var(--foreground)",
  labelColor: "var(--foreground)",
}
