import { EDITOR_MODE_INFO, EDITOR_MODES } from "@/utils"

import { Kbd } from "@/components/kbd"

export function ToolbarPreview() {
  return (
    <section id="modes" className="border-border scroll-mt-14 border-t">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-16 md:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-3xl leading-tight font-medium tracking-[-0.01em] text-balance md:text-4xl">
            Five modes, one key each
          </h2>
          <p className="text-subtle mt-4 max-w-md leading-relaxed">
            The canvas does one job at a time. Press a key to switch, and the
            toolbar shows which mode is live.
          </p>
          <p className="text-muted-foreground mt-6 max-w-md text-sm leading-relaxed">
            Edges can be directed or undirected, and nodes can be numbered from
            0, from 1, or named.
          </p>
        </div>
        <ul className="divide-border border-border divide-y border-y">
          {EDITOR_MODES.map((mode) => {
            const info = EDITOR_MODE_INFO[mode.value]
            return (
              <li
                key={mode.value}
                className="grid grid-cols-[40px_minmax(0,1fr)] gap-x-4 py-5 sm:grid-cols-[40px_120px_minmax(0,1fr)]"
              >
                <Kbd className="mt-0.5 h-7 min-w-7 justify-self-start text-xs">
                  {mode.shortcut}
                </Kbd>
                <h3 className="font-medium">{mode.label}</h3>
                <p className="text-subtle col-start-2 mt-1 text-sm leading-relaxed sm:col-start-3 sm:mt-0">
                  {info.description}
                </p>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
