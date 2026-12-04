import type {
  GraphConfig,
  GraphConfigCommandKey,
  GraphDirection,
  IndexMode,
  InteractionMode,
} from "@/types"

export const DEFAULT_CONFIG: GraphConfig = {
  nodeRadius: 19,
  edgeIdealLength: 140,
  nodeBackground: "var(--background)",
  nodeColor: "var(--foreground)",
  edgeColor: "var(--foreground)",
  labelColor: "var(--foreground)",
  nodeLabelFontSize: 16,
  edgeLabelFontSize: 18,
}

export const EDITOR_MODES: {
  value: InteractionMode
  label: string
  shortcut: string
}[] = [
  { value: "force", label: "Force", shortcut: "V" },
  { value: "draw", label: "Draw", shortcut: "D" },
  { value: "edit", label: "Edit", shortcut: "E" },
  { value: "delete", label: "Delete", shortcut: "X" },
  { value: "config", label: "Config", shortcut: "C" },
]

export const EDITOR_INDEX_MODES: {
  value: IndexMode
  label: string
  compactLabel: string
}[] = [
  { value: "0-index", label: "0-index", compactLabel: "0-index" },
  { value: "1-index", label: "1-index", compactLabel: "1-index" },
  { value: "custom", label: "Custom", compactLabel: "Custom" },
]

export const EDITOR_DIRECTIONS: {
  value: GraphDirection
  label: string
}[] = [
  { value: "undirected", label: "Undirected" },
  { value: "directed", label: "Directed" },
]

export const LARGE_GRAPH_NODE_THRESHOLD = 500
export const GRAPH_CANVAS_PADDING = 20
export const GRAPH_CURVE_OFFSET = 50

export const GRAPH_RESET_DIALOG = {
  title: "Reset graph?",
  description:
    "This will clear nodes, edges, labels, and restore default config.",
} as const

export const MOBILE_DIALOG_COPY = {
  options: {
    title: "Graph options",
    description: "Direction, labels, search and history",
  },
  textEditor: {
    title: "Edge list",
    description: "Edit the graph as text, one edge per line",
  },
  modeConfig: {
    title: "Mode and style",
    description: "Pick how the canvas reacts and how it looks",
  },
  export: {
    title: "Share and export",
    description: "Copy a link or download the graph",
  },
} as const

export const TABLET_SHEET_COPY = {
  title: "Panel",
  description: "Search, mode details, style and export",
} as const

export const EDITOR_MODE_INFO: Record<
  InteractionMode,
  { title: string; description: string; bullets: string[] }
> = {
  force: {
    title: "Force",
    description:
      "Nodes repel each other while gravity pulls them to the center, so the layout settles on its own.",
    bullets: [
      "Drag a node to move it",
      "Click a node to pin or unpin it",
      "Dragging keeps a node's pinned state",
    ],
  },
  draw: {
    title: "Draw",
    description:
      "Add nodes and edges by hand. The edge list updates as you draw.",
    bullets: [
      "Click empty space to add a node",
      "Drag from one node to another to add an edge",
      "New nodes start pinned",
    ],
  },
  edit: {
    title: "Edit",
    description: "Rename nodes and set edge weights and labels.",
    bullets: [
      "Click a node to rename it",
      "Click an edge to set its weight and label",
      "Enter saves, Esc cancels",
    ],
  },
  delete: {
    title: "Delete",
    description: "Remove nodes and edges. The edge list updates as you delete.",
    bullets: [
      "Click a node to remove it with its edges",
      "Click an edge to remove only that edge",
    ],
  },
  config: {
    title: "Config",
    description: "Tune sizes and colors, then run a layout.",
    bullets: [],
  },
}

export const GRAPH_CONFIG_COMMANDS: {
  key: GraphConfigCommandKey
  name: string
  description: string
}[] = [
  {
    key: "fix-all",
    name: "Pin all nodes",
    description: "Lock every node in place",
  },
  {
    key: "unfix-all",
    name: "Unpin all nodes",
    description: "Let the simulation move every node",
  },
  {
    key: "arrange-layered",
    name: "Layered",
    description: "Arrange nodes in layers, like a tree",
  },
  {
    key: "arrange-circular",
    name: "Circular",
    description: "Arrange nodes on a circle",
  },
  {
    key: "arrange-grid",
    name: "Grid",
    description: "Arrange nodes on a grid",
  },
]

export const GRAPH_ACTIONS_COPY = {
  exportJsonTitle: "Export JSON",
  exportJsonDescription:
    "Downloads the graph, its labels and style as a .json file.",
  importJsonTitle: "Import JSON",
  importJsonDescription:
    "Paste graph JSON or drop a .json file. Colors must be hex (#RRGGBB). The import replaces the current graph.",
} as const
