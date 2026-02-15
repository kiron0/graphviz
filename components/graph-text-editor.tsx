"use client"

import * as React from "react"

import { useGraphStore } from "@/lib/graph-store"
import type { IndexMode } from "@/lib/graph-types"

type ValidationIssue = { line: number; message: string }

function formatIssueLineLabel(line: number) {
  if (line === 1) return "Node Count"
  return `Line ${line - 1}`
}

function validateGraphText(
  text: string,
  indexMode: IndexMode
): ValidationIssue[] {
  const issues: ValidationIssue[] = []
  const lines = text.split("\n")
  const firstLineRaw = (lines[0] || "").trim()
  const nodeCount = parseInt(firstLineRaw, 10)
  const hasValidNodeCount =
    firstLineRaw !== "" && !isNaN(nodeCount) && nodeCount >= 0

  if (!hasValidNodeCount) {
    issues.push({
      line: 1,
      message: "Node count must be a non-negative integer.",
    })
  }

  const offset = indexMode === "1-index" ? 1 : 0

  for (let i = 1; i < lines.length; i++) {
    const raw = lines[i].trim()
    if (!raw) continue

    const lineNo = i + 1
    const parts = raw.split(/\s+/)
    if (parts.length < 2) {
      issues.push({
        line: lineNo,
        message: "Each edge line needs two node indices.",
      })
      continue
    }

    const a = parseInt(parts[0], 10)
    const b = parseInt(parts[1], 10)
    if (isNaN(a) || isNaN(b)) {
      issues.push({ line: lineNo, message: "Node indices must be integers." })
      continue
    }

    const src = a - offset
    const tgt = b - offset

    if (src === tgt) {
      issues.push({ line: lineNo, message: "Self-loop edges are not allowed." })
      continue
    }

    if (
      hasValidNodeCount &&
      (src < 0 || src >= nodeCount || tgt < 0 || tgt >= nodeCount)
    ) {
      issues.push({
        line: lineNo,
        message: `Index out of range for node count ${nodeCount}.`,
      })
    }
  }

  return issues
}

export function GraphTextEditor() {
  const { nodes, edges, indexMode, actions } = useGraphStore()
  const [localText, setLocalText] = React.useState("")
  const textareaRef = React.useRef<HTMLTextAreaElement>(null)
  const lineNumbersRef = React.useRef<HTMLDivElement>(null)
  const skipNextSync = React.useRef(false)

  const canonicalText = React.useMemo(() => {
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

  React.useEffect(() => {
    if (skipNextSync.current) {
      skipNextSync.current = false
      return
    }
    setLocalText(canonicalText)
  }, [canonicalText])

  const validationIssues = React.useMemo(
    () => validateGraphText(localText, indexMode),
    [localText, indexMode]
  )

  const handleNodeCountChange = (value: string) => {
    const lines = localText.split("\n")
    lines[0] = value
    const newText = lines.join("\n")
    setLocalText(newText)
    skipNextSync.current = true
    if (validateGraphText(newText, indexMode).length === 0) {
      actions.parseFromText(newText)
    }
  }

  const handleEdgeLinesChange = (value: string) => {
    const edgeLinesParsed = value
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)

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

    const neededCount = maxIdx >= 0 ? maxIdx + 1 : 0
    const nodeCount = Math.max(
      neededCount,
      edgeLinesParsed.length > 0 ? neededCount : 0
    )

    const newText = String(nodeCount) + "\n" + value
    setLocalText(newText)
    skipNextSync.current = true
    if (validateGraphText(newText, indexMode).length === 0) {
      actions.parseFromText(newText)
    }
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
        <div className="mb-1 px-1 text-xs font-semibold">Node Count:</div>
        <div className="mb-2 flex items-start">
          <div className="text-muted-foreground w-8 shrink-0 pr-1 text-right text-xs leading-6 select-none">
            1
          </div>
          <input
            type="text"
            value={nodeCountLine}
            onChange={(e) => handleNodeCountChange(e.target.value)}
            className="text-foreground min-h-11 w-full border-0 bg-transparent px-1 py-0 text-sm leading-6 outline-none md:min-h-0"
          />
        </div>

        <div className="mb-1 px-1 text-xs font-semibold">Graph Data:</div>
        <div className="relative flex flex-1 overflow-auto">
          <div
            ref={lineNumbersRef}
            className="text-muted-foreground pointer-events-none w-8 shrink-0 overflow-hidden pr-1 text-right text-xs select-none"
          >
            {edgeLinesArray.map((_, i) => (
              <div key={i} className="leading-5.5">
                {i + 1}
              </div>
            ))}
          </div>
          <textarea
            ref={textareaRef}
            value={edgeLines}
            onChange={(e) => handleEdgeLinesChange(e.target.value)}
            onScroll={handleScroll}
            className="text-foreground min-h-48 flex-1 resize-none border-0 bg-transparent px-1 text-sm leading-5.5 outline-none"
            spellCheck={false}
          />
        </div>
        {validationIssues.length > 0 && (
          <div className="border-destructive/40 bg-destructive/5 text-destructive mt-2 rounded-md border p-2 text-xs">
            {validationIssues.slice(0, 4).map((issue, i) => (
              <div key={`${issue.line}-${issue.message}-${i}`}>
                {formatIssueLineLabel(issue.line)}: {issue.message}
              </div>
            ))}
            {validationIssues.length > 4 && (
              <div>+{validationIssues.length - 4} more issue(s)</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
