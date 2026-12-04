"use client"

import Link from "next/link"
import { ArrowRight, Search } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { cn } from "@/lib/utils"
import { useAnchorScroll } from "@/hooks/use-anchor-scroll"
import { buttonVariants } from "@/components/ui/button"
import { Kbd } from "@/components/kbd"
import { LogoMark } from "@/components/logo"

const NODES = [
  { id: 0, x: 64, y: 84 },
  { id: 1, x: 196, y: 52 },
  { id: 2, x: 132, y: 188 },
  { id: 3, x: 296, y: 144 },
  { id: 4, x: 244, y: 256 },
  { id: 5, x: 356, y: 244 },
]

const EDGES = [
  { from: 0, to: 1, w: 4 },
  { from: 0, to: 2, w: 1 },
  { from: 2, to: 1, w: 2 },
  { from: 1, to: 3, w: 5 },
  { from: 2, to: 3, w: 8 },
  { from: 3, to: 4, w: 3 },
  { from: 4, to: 5, w: 1 },
  { from: 3, to: 5, w: 6 },
]

const FOCUSED = 3
const MODES = ["Force", "Draw", "Edit", "Delete", "Config"]
const EASE = [0.22, 1, 0.36, 1] as const

function GraphPreview() {
  return (
    <svg
      viewBox="0 0 420 300"
      className="h-full w-full"
      role="img"
      aria-label="A weighted graph of six nodes with node 3 found by search"
    >
      {EDGES.map((e) => {
        const a = NODES[e.from]
        const b = NODES[e.to]
        const mx = (a.x + b.x) / 2
        const my = (a.y + b.y) / 2
        return (
          <g key={`${e.from}-${e.to}`}>
            <line
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke="currentColor"
              strokeOpacity={0.7}
              strokeWidth={1.5}
            />
            <rect
              x={mx - 9}
              y={my - 9}
              width={18}
              height={18}
              rx={4}
              fill="var(--card)"
            />
            <text
              x={mx}
              y={my + 4}
              textAnchor="middle"
              className="fill-muted-foreground font-mono text-[12px]"
            >
              {e.w}
            </text>
          </g>
        )
      })}
      {NODES.map((n) => {
        const focused = n.id === FOCUSED
        return (
          <g key={n.id}>
            {focused && (
              <circle
                cx={n.x}
                cy={n.y}
                r={24}
                fill="var(--primary)"
                fillOpacity={0.12}
              />
            )}
            <circle
              cx={n.x}
              cy={n.y}
              r={16}
              fill="var(--background)"
              stroke={focused ? "var(--primary)" : "currentColor"}
              strokeWidth={focused ? 2.5 : 1.5}
            />
            <text
              x={n.x}
              y={n.y + 4.5}
              textAnchor="middle"
              className="fill-foreground font-mono text-[13px] font-medium"
            >
              {n.id}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function ProductWindow() {
  const lines = EDGES.map((e) => `${e.from} ${e.to} ${e.w}`)
  return (
    <div className="border-border bg-background overflow-hidden rounded-2xl border shadow-[0_24px_48px_-24px_rgb(0_0_0/0.18)]">
      <div className="border-border flex h-11 items-center gap-3 border-b px-3">
        <LogoMark className="size-4" />
        <div className="bg-muted border-border hidden items-center gap-0.5 rounded-md border p-0.5 sm:flex">
          {MODES.map((m, i) => (
            <span
              key={m}
              className={cn(
                "rounded-[5px] px-2 py-0.5 text-[11px]",
                i === 0
                  ? "bg-card text-foreground dark:bg-accent shadow-[0_1px_2px_rgb(0_0_0/0.08)]"
                  : "text-muted-foreground"
              )}
            >
              {m}
            </span>
          ))}
        </div>
        <div className="border-input bg-card ml-auto flex h-7 w-36 items-center gap-1.5 rounded-md border px-2">
          <Search className="text-muted-foreground size-3.5" />
          <span className="text-foreground font-mono text-[11px]">3</span>
          <span className="text-muted-foreground ml-auto font-mono text-[11px]">
            1/1
          </span>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-[148px_minmax(0,1fr)]">
        <div className="border-border hidden border-r p-3 sm:block">
          <div className="text-muted-foreground mb-2 flex items-center justify-between text-[11px]">
            <span>Nodes</span>
            <span className="text-foreground font-mono">6</span>
          </div>
          <div className="border-border bg-card rounded-md border py-1.5 font-mono text-[12px] leading-[22px]">
            {lines.map((line, i) => (
              <div key={line} className="flex">
                <span className="text-muted-foreground/70 w-6 shrink-0 pr-2 text-right tabular-nums">
                  {i + 1}
                </span>
                <span className="text-foreground">{line}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-card bg-dot-grid text-foreground aspect-[7/5] p-2">
          <GraphPreview />
        </div>
      </div>
    </div>
  )
}

export function Hero() {
  const { scrollToId } = useAnchorScroll()
  const reduce = useReducedMotion()

  const enter = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, delay, ease: EASE },
        }

  return (
    <section
      id="hero"
      className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pt-24 pb-16 md:pt-36 md:pb-20 lg:min-h-[min(100dvh,800px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:pt-24 lg:pb-16"
    >
      <div className="flex flex-col items-start">
        <motion.h1
          {...enter(0)}
          className="text-[40px] leading-[1.05] font-medium tracking-[-0.03em] text-balance sm:text-5xl xl:text-[56px]"
        >
          Type an edge list. Get a graph you can drag.
        </motion.h1>
        <motion.p
          {...enter(0.05)}
          className="text-subtle mt-6 max-w-[34rem] text-lg leading-[1.6]"
        >
          Write{" "}
          <code className="text-foreground font-mono text-base">
            u v weight
          </code>{" "}
          lines or draw on the canvas. A force layout places the nodes, both
          views stay in sync, and you can export PNG, SVG or JSON in your
          browser.
        </motion.p>
        <motion.div
          {...enter(0.1)}
          className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4"
        >
          <Link href="/editor" className={buttonVariants({ size: "lg" })}>
            Open the editor
            <ArrowRight />
          </Link>
          <a
            href="#modes"
            onClick={(e) => {
              e.preventDefault()
              scrollToId("modes")
            }}
            className="text-subtle hover:text-foreground inline-flex items-center gap-2 text-sm transition-colors"
          >
            How it works
          </a>
        </motion.div>
        <motion.p
          {...enter(0.15)}
          className="text-muted-foreground mt-10 hidden items-center gap-1.5 text-sm lg:flex"
        >
          Switch modes with <Kbd>V</Kbd>
          <Kbd>D</Kbd>
          <Kbd>E</Kbd>
          <Kbd>X</Kbd>
          <Kbd>C</Kbd>
        </motion.p>
      </div>
      <motion.div {...enter(0.1)} className="w-full">
        <ProductWindow />
      </motion.div>
    </section>
  )
}
