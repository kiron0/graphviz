export const HEX_COLOR_RE = /^#[\da-fA-F]{6}$/

export const GRAPH_ACTIONS_COPY = {
  exportJsonTitle: "Export JSON",
  exportJsonDescription:
    "Export graph as JSON. This will download a file to your computer.",
  importJsonTitle: "Import JSON",
  importJsonDescription:
    "Paste graph JSON or upload a .json file. Config colors must be HEX format (#RRGGBB). This will import the graph into the current session.",
} as const
