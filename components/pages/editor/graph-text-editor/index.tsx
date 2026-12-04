"use client"

import * as React from "react"
import { useGraphStore } from "@/utils"

import {
  formatIssueLineLabel,
  parseIntegerToken,
  validateGraphText,
} from "./utils"

interface GraphTextEditorProps {
  disabled?: boolean
}

export function GraphTextEditor({ disabled }: GraphTextEditorProps) {
  const { nodes, edges, indexMode, direction, actions } = useGraphStore()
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
      let line = `${src} ${tgt}`
      if (typeof e.weight === "number" && Number.isFinite(e.weight)) {
        line += ` ${e.weight}`
      }
      if (e.label?.trim()) {
        line += ` ${e.label.trim()}`
      }
      result += `\n${line}`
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
    () => validateGraphText(localText, indexMode, direction),
    [localText, indexMode, direction]
  )

  const handleNodeCountChange = (value: string) => {
    const lines = localText.split("\n")
    lines[0] = value
    const newText = lines.join("\n")
    setLocalText(newText)
    skipNextSync.current = true
    if (validateGraphText(newText, indexMode, direction).length === 0) {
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
      const a = parseIntegerToken(parts[0])
      if (a !== null) maxIdx = Math.max(maxIdx, a - offset)

      if (parts.length >= 2) {
        const b = parseIntegerToken(parts[1])
        if (b !== null) maxIdx = Math.max(maxIdx, b - offset)
      }
    }

    const nodeCount = maxIdx >= 0 ? maxIdx + 1 : 0

    const newText = String(nodeCount) + "\n" + value
    setLocalText(newText)
    skipNextSync.current = true
    if (validateGraphText(newText, indexMode, direction).length === 0) {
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
    <div className="flex h-full min-h-0 flex-col text-sm">
      <div className="flex items-center justify-between gap-3 pb-3">
        <label
          htmlFor="graph-node-count"
          className="text-subtle flex items-center gap-3"
        >
          Nodes
          <input
            id="graph-node-count"
            type="text"
            inputMode="numeric"
            value={nodeCountLine}
            onChange={(e) => handleNodeCountChange(e.target.value)}
            readOnly={disabled}
            disabled={disabled}
            className="border-input bg-card text-foreground focus-visible:ring-ring/50 h-8 w-16 rounded-md border px-2 font-mono text-[13px] tabular-nums outline-none focus-visible:ring-[3px] disabled:cursor-default"
          />
        </label>
        <span className="text-muted-foreground font-mono text-xs tabular-nums">
          {edges.length} {edges.length === 1 ? "edge" : "edges"}
        </span>
      </div>

      <div className="border-input bg-card focus-within:ring-ring/50 relative flex min-h-48 flex-1 overflow-hidden rounded-lg border focus-within:ring-[3px]">
        <div
          ref={lineNumbersRef}
          aria-hidden
          className="text-muted-foreground/70 bg-muted/60 border-border pointer-events-none w-9 shrink-0 overflow-hidden border-r py-2 pr-2 text-right font-mono text-xs select-none"
        >
          {edgeLinesArray.map((_, i) => (
            <div key={i} className="leading-5.5 tabular-nums">
              {i + 1}
            </div>
          ))}
        </div>
        <textarea
          ref={textareaRef}
          value={edgeLines}
          onChange={(e) => handleEdgeLinesChange(e.target.value)}
          onScroll={handleScroll}
          readOnly={disabled}
          disabled={disabled}
          aria-label="Edge list, one edge per line"
          placeholder="0 1"
          className="text-foreground placeholder:text-muted-foreground/60 flex-1 resize-none border-0 bg-transparent px-3 py-2 font-mono text-[13px] leading-5.5 whitespace-pre outline-none disabled:cursor-default"
          spellCheck={false}
        />
      </div>

      <p className="text-muted-foreground pt-2 text-xs">
        One edge per line:{" "}
        <code className="text-subtle font-mono whitespace-nowrap">
          u v [weight] [label]
        </code>
      </p>

      {validationIssues.length > 0 && (
        <div
          role="alert"
          className="border-destructive/30 bg-destructive/5 text-destructive mt-3 flex flex-col gap-1 rounded-md border px-3 py-2 text-xs"
        >
          {validationIssues.slice(0, 8).map((issue, i) => (
            <div key={`${issue.line}-${issue.message}-${i}`}>
              <span className="font-mono">
                {formatIssueLineLabel(issue.line)}
              </span>
              {" · "}
              {issue.message}
            </div>
          ))}
          {validationIssues.length > 8 && (
            <div>{validationIssues.length - 8} more</div>
          )}
        </div>
      )}
    </div>
  )
}
