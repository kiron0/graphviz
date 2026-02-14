"use client"

import { useEffect, useMemo, useRef, useState } from "react"

import { useGraphStore } from "@/lib/graph-store"

export function GraphTextEditor() {
  const { nodes, edges, indexMode, actions } = useGraphStore()
  const [localText, setLocalText] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const lineNumbersRef = useRef<HTMLDivElement>(null)
  const skipNextSync = useRef(false)

  // Derive the canonical text from state (only structural info, no positions)
  const canonicalText = useMemo(() => {
    if (nodes.length === 0) {
      return "0"
    }

    const offset = indexMode === "1-index" ? 1 : 0
    let result = String(nodes.length)
    edges.forEach((e) => {
      const src = parseInt(e.source, 10) + offset
      const tgt = parseInt(e.target, 10) + offset
      result += `\n${src} ${tgt}`
    })
    return result
  }, [nodes.length, edges, indexMode])

  // Sync canonical -> local when graph structure changes externally
  useEffect(() => {
    if (skipNextSync.current) {
      skipNextSync.current = false
      return
    }
    setLocalText(canonicalText)
  }, [canonicalText])

  const handleNodeCountChange = (value: string) => {
    const lines = localText.split("\n")
    lines[0] = value
    const newText = lines.join("\n")
    setLocalText(newText)
    skipNextSync.current = true
    actions.parseFromText(newText)
  }

  const handleEdgeLinesChange = (value: string) => {
    const edgeLinesParsed = value.split("\n").map((l) => l.trim()).filter(Boolean)

    // Find the max node index referenced in the edges
    let maxIdx = -1
    const offset = indexMode === "1-index" ? 1 : 0
    for (const line of edgeLinesParsed) {
      const parts = line.split(/\s+/)
      if (parts.length >= 2) {
        const a = parseInt(parts[0], 10)
        const b = parseInt(parts[1], 10)
        if (!isNaN(a)) maxIdx = Math.max(maxIdx, a - offset)
        if (!isNaN(b)) maxIdx = Math.max(maxIdx, b - offset)
      }
    }

    // Node count = at least enough to cover all referenced indices
    // If no edges, reset to 0
    const neededCount = maxIdx >= 0 ? maxIdx + 1 : 0
    const currentCount = parseInt(localText.split("\n")[0], 10) || 0
    const nodeCount = Math.max(neededCount, edgeLinesParsed.length > 0 ? neededCount : 0)

    const newText = String(nodeCount) + "\n" + value
    setLocalText(newText)
    skipNextSync.current = true
    actions.parseFromText(newText)
  }

  const handleScroll = () => {
    if (textareaRef.current && lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = textareaRef.current.scrollTop
    }
  }

  const allLines = localText.split("\n")
  const nodeCountLine = allLines[0] || ""
  const edgeLines = allLines.slice(1).join("\n")
  const edgeLinesArray = allLines.slice(1)

  return (
    <div className="flex h-full flex-col overflow-hidden font-mono text-sm">
      <div className="flex-1 overflow-hidden">
        <div className="mb-1 px-1 text-xs font-semibold">
          Node Count:
        </div>
        <div className="mb-2 flex items-start">
          <div className="text-muted-foreground w-8 shrink-0 pr-1 text-right text-xs leading-6 select-none">
            1
          </div>
          <input
            type="text"
            value={nodeCountLine}
            onChange={(e) => handleNodeCountChange(e.target.value)}
            className="text-foreground focus:bg-accent min-h-[44px] w-full border-0 bg-transparent px-1 py-0 text-sm leading-6 outline-none md:min-h-0"
          />
        </div>

        <div className="mb-1 px-1 text-xs font-semibold">
          Graph Data:
        </div>
        <div className="relative flex flex-1 overflow-auto">
          <div
            ref={lineNumbersRef}
            className="text-muted-foreground pointer-events-none w-8 shrink-0 overflow-hidden pr-1 text-right text-xs select-none"
          >
            {edgeLinesArray.map((_, i) => (
              <div key={i} className="leading-[22px]">
                {i + 1}
              </div>
            ))}
          </div>
          <textarea
            ref={textareaRef}
            value={edgeLines}
            onChange={(e) => handleEdgeLinesChange(e.target.value)}
            onScroll={handleScroll}
            className="text-foreground flex-1 resize-none border-0 bg-transparent px-1 text-sm leading-[22px] outline-none"
            spellCheck={false}
            style={{
              minHeight: "200px",
            }}
          />
        </div>
      </div>
    </div>
  )
}
