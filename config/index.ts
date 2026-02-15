import packageJson from "../package.json"

const title = "Graph Editor"
const tagLine = "Interactive Graph Visualization"

const siteConfig = {
  title,
  tagLine,
  description:
    "An interactive, responsive graph editor built for visualizing and manipulating graph data structures with real-time force-directed physics.",
  keywords: [
    "graph editor",
    "visual graph editor",
    "force directed graph",
    "interactive graph",
    "node link diagram",
    "visualization tool",
    "responsive graph editor",
    "graph visualization",
    "web development project",
  ],
  contact: {
    name: "Toufiq Hasan Kiron",
    email: "hello@kiron.dev",
    website: "https://graph.kiron.dev",
    github: "https://github.com/kiron0",
    linkedin: "https://linkedin.com/in/toufiq-hasan-kiron",
  },
  ogImage: "/root.png",
  keys: {
    storageKey: `${title.toLowerCase().replace(" ", "-")}-state-v1`,
    installPrompt: `${title.toLowerCase().replace(" ", "-")}-install-prompt`,
    hideDuration: 3 * 24 * 60 * 60 * 1000, // 3 days
  },
}

export const Config = {
  ...siteConfig,
  version: packageJson.version,
}
