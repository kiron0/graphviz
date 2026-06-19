"use client"

import dynamic from "next/dynamic"

import { EditorLoadingSkeleton } from "@/app/editor/loading"

const GraphEditor = dynamic(
  () =>
    import("@/components/pages/editor").then((mod) => ({
      default: mod.GraphEditor,
    })),
  {
    ssr: false,
    loading: () => <EditorLoadingSkeleton />,
  }
)

export function EditorPageClient() {
  return <GraphEditor />
}
