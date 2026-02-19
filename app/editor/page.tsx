import type { Metadata } from "next"
import { Config } from "@/config"

import { GraphEditor } from "@/components/pages/editor"

export const metadata: Metadata = {
  title: "Graph Editor",
  description:
    "Interactive graph editor with force-directed layouts, text-based editing, and export options.",
  alternates: {
    canonical: "/editor",
  },
  openGraph: {
    type: "website",
    url: `${Config.contact.website}/editor`,
    title: "Graph Editor",
    description:
      "Edit and explore graph structures with a powerful force-directed editor.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Graph Editor",
    description:
      "Edit and explore graph structures with a powerful force-directed editor.",
  },
}

export default function Page() {
  return <GraphEditor />
}
