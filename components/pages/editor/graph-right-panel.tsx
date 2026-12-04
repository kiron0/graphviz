"use client"

import { EDITOR_MODE_INFO, EDITOR_MODES, useGraphStore } from "@/utils"

import { Kbd } from "@/components/kbd"
import { ConfigPanel } from "@/components/pages/editor/config-panel"

export function GraphRightPanel() {
  const { mode } = useGraphStore()
  const info = EDITOR_MODE_INFO[mode]
  const shortcut = EDITOR_MODES.find((m) => m.value === mode)?.shortcut

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium">{info.title} mode</h2>
        {shortcut && <Kbd>{shortcut}</Kbd>}
      </div>
      <p className="text-subtle text-sm leading-relaxed">{info.description}</p>
      {info.bullets.length > 0 && (
        <ul className="flex flex-col gap-2 text-sm">
          {info.bullets.map((b) => (
            <li key={b} className="text-subtle flex gap-2.5 leading-snug">
              <span
                aria-hidden
                className="bg-muted-foreground/60 mt-[7px] size-1 shrink-0 rounded-full"
              />
              {b}
            </li>
          ))}
        </ul>
      )}
      {mode === "config" && <ConfigPanel />}
    </div>
  )
}
