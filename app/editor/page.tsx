import type { Metadata } from "next"
import { Config } from "@/config"

import { EditorPageClient } from "@/app/editor/editor-page-client"

export const metadata: Metadata = {
  title: "Graph Editor",
  description:
    "Interactive graph editor with force-directed layouts, text-based editing, and export options.",
  alternates: {
    canonical: "/editor",
  },
  openGraph: {
    type: "website",
    url: `${Config.siteUrl}/editor`,
    title: "Graph Editor",
    description:
      "Type an edge list or draw on the canvas, then drag the graph into shape.",
    images: [Config.ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Graph Editor",
    description:
      "Type an edge list or draw on the canvas, then drag the graph into shape.",
    images: [Config.ogImage],
  },
}

export default function Page() {
  return <EditorPageClient />
}
