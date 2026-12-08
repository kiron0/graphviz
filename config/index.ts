import packageJson from "../package.json"

const title = "GraphViz"
const tagLine = "Interactive Graph Visualization"

const siteConfig = {
  title,
  tagLine,
  siteUrl: "https://graph.kiron.dev",
  description:
    "Build and explore graph structures with force layouts, instant editing, and export-ready visuals.",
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
    website: "https://kiron.dev",
    github: "https://github.com/kiron0",
    linkedin: "https://linkedin.com/in/toufiq-hasan-kiron",
  },
  ogImage: {
    url: "/og-image.png",
    width: 1200,
    height: 630,
    alt: "GraphViz interactive graph editor with an edge list and a weighted graph",
  },
  keys: {
    storageKey: `${title.toLowerCase().replace(" ", "-")}-state-v1`,
    installPrompt: `${title.toLowerCase().replace(" ", "-")}-install-prompt`,
    shareParam: "graph",
    hideDuration: 3 * 24 * 60 * 60 * 1000, // 3 days
  },
}

export const Config = {
  ...siteConfig,
  version: packageJson.version,
}
