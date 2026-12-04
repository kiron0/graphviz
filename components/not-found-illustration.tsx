import { cn } from "@/lib/utils"

type Point = [number, number]
type Edge = { from: string; to: string; weight?: string; ghost?: boolean }

function digitFour(offsetX: number, prefix: string) {
  const nodes: Record<string, Point> = {
    [`${prefix}a`]: [offsetX + 72, 36],
    [`${prefix}b`]: [offsetX, 152],
    [`${prefix}c`]: [offsetX + 72, 152],
    [`${prefix}d`]: [offsetX + 116, 152],
    [`${prefix}e`]: [offsetX + 72, 228],
  }
  const edges: Edge[] = [
    { from: `${prefix}a`, to: `${prefix}b`, weight: "3" },
    { from: `${prefix}b`, to: `${prefix}c` },
    { from: `${prefix}c`, to: `${prefix}d` },
    { from: `${prefix}a`, to: `${prefix}c`, weight: "5" },
    { from: `${prefix}c`, to: `${prefix}e`, weight: "1" },
  ]
  return { nodes, edges }
}

const LEFT = digitFour(36, "l")
const RIGHT = digitFour(332, "r")

const ZERO_NODES: Record<string, Point> = {
  zt: [260, 36],
  ztr: [306, 84],
  zbr: [306, 180],
  zb: [260, 228],
  zbl: [214, 180],
  ztl: [214, 84],
}

const ZERO_EDGES: Edge[] = [
  { from: "ztl", to: "zt", weight: "2" },
  { from: "zt", to: "ztr" },
  { from: "ztr", to: "zbr", ghost: true },
  { from: "zbr", to: "zb", ghost: true },
  { from: "zb", to: "zbl", weight: "4" },
  { from: "zbl", to: "ztl" },
]

const NODES: Record<string, Point> = {
  ...LEFT.nodes,
  ...ZERO_NODES,
  ...RIGHT.nodes,
}

const EDGES: Edge[] = [...LEFT.edges, ...ZERO_EDGES, ...RIGHT.edges]

const GHOST = "zbr"

const NODE_IDS = Object.keys(NODES).filter((id) => id !== GHOST)

const MONO = "var(--font-jetbrains-mono), ui-monospace, monospace"

function midpoint(edge: Edge): Point {
  const [x1, y1] = NODES[edge.from]
  const [x2, y2] = NODES[edge.to]
  return [(x1 + x2) / 2, (y1 + y2) / 2]
}

export function NotFoundIllustration({ className }: { className?: string }) {
  const [ghostX, ghostY] = NODES[GHOST]
  const chipX = ghostX + 12
  const chipY = 266

  return (
    <svg
      viewBox="0 0 520 300"
      role="img"
      aria-label="The number 404 drawn as a graph. One node of the zero is missing and a search for it finds no match."
      className={cn("h-auto w-full", className)}
    >
      <defs>
        <pattern
          id="not-found-dots"
          width="16"
          height="16"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="8" cy="8" r="1.1" fill="var(--grid-dot)" />
        </pattern>
        <radialGradient id="not-found-fade" cx="50%" cy="48%" r="58%">
          <stop offset="0.6" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="not-found-mask">
          <rect width="520" height="300" fill="url(#not-found-fade)" />
        </mask>
        <filter
          id="not-found-lift"
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
        >
          <feDropShadow
            dx="0"
            dy="2"
            stdDeviation="2"
            floodColor="#000"
            floodOpacity="0.14"
          />
        </filter>
      </defs>

      <rect
        width="520"
        height="300"
        fill="url(#not-found-dots)"
        mask="url(#not-found-mask)"
      />

      <g
        stroke="var(--foreground)"
        strokeOpacity="0.05"
        strokeWidth="30"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        {EDGES.filter((edge) => !edge.ghost).map((edge) => {
          const [x1, y1] = NODES[edge.from]
          const [x2, y2] = NODES[edge.to]
          return (
            <line
              key={`u-${edge.from}-${edge.to}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
            />
          )
        })}
      </g>

      <g strokeLinecap="round">
        {EDGES.map((edge) => {
          const [x1, y1] = NODES[edge.from]
          const [x2, y2] = NODES[edge.to]
          return (
            <line
              key={`${edge.from}-${edge.to}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={edge.ghost ? "var(--primary)" : "var(--foreground)"}
              strokeOpacity={edge.ghost ? 0.85 : 0.7}
              strokeWidth="2"
              strokeDasharray={edge.ghost ? "5 6" : undefined}
            />
          )
        })}
      </g>

      <g fontFamily={MONO} fontSize="11" className="max-sm:hidden">
        {EDGES.filter((edge) => edge.weight).map((edge) => {
          const [x, y] = midpoint(edge)
          return (
            <g key={`w-${edge.from}-${edge.to}`}>
              <rect
                x={x - 9}
                y={y - 9}
                width="18"
                height="18"
                rx="5"
                fill="var(--background)"
              />
              <text
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                fill="var(--muted-foreground)"
              >
                {edge.weight}
              </text>
            </g>
          )
        })}
      </g>

      <g className="max-sm:hidden">
        <line
          x1={ghostX}
          y1={ghostY + 14}
          x2={chipX - 40}
          y2={chipY - 14}
          stroke="var(--primary)"
          strokeOpacity="0.5"
          strokeWidth="1.25"
          strokeDasharray="2 4"
          strokeLinecap="round"
        />
      </g>

      <circle
        cx={ghostX}
        cy={ghostY}
        r="26"
        fill="var(--primary)"
        fillOpacity="0.1"
      />
      <circle
        cx={ghostX}
        cy={ghostY}
        r="13"
        fill="var(--background)"
        stroke="var(--primary)"
        strokeWidth="2"
        strokeDasharray="4 3.5"
      />
      <text
        x={ghostX}
        y={ghostY}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily={MONO}
        fontSize="13"
        fontWeight="500"
        fill="var(--primary)"
      >
        ?
      </text>

      <g filter="url(#not-found-lift)">
        {NODE_IDS.map((id) => {
          const [x, y] = NODES[id]
          return (
            <circle
              key={id}
              cx={x}
              cy={y}
              r="13"
              fill="var(--card)"
              stroke="var(--foreground)"
              strokeWidth="2"
            />
          )
        })}
      </g>

      <g
        fontFamily={MONO}
        fontSize="10"
        fontWeight="500"
        className="max-sm:hidden"
      >
        {NODE_IDS.map((id, index) => {
          const [x, y] = NODES[id]
          return (
            <text
              key={`n-${id}`}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fill="var(--foreground)"
            >
              {index}
            </text>
          )
        })}
      </g>

      <g className="max-sm:hidden">
        <g filter="url(#not-found-lift)">
          <rect
            x={chipX - 52}
            y={chipY - 15}
            width="132"
            height="30"
            rx="8"
            fill="var(--card)"
            stroke="var(--border)"
          />
        </g>
        <g
          transform={`translate(${chipX - 42} ${chipY - 6})`}
          fill="none"
          stroke="var(--muted-foreground)"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <circle cx="5" cy="5" r="4.25" />
          <path d="m8.25 8.25 3 3" />
        </g>
        <text
          x={chipX - 24}
          y={chipY}
          dominantBaseline="central"
          fontFamily={MONO}
          fontSize="11"
          fill="var(--foreground)"
        >
          this page
        </text>
        <text
          x={chipX + 72}
          y={chipY}
          textAnchor="end"
          dominantBaseline="central"
          fontFamily={MONO}
          fontSize="11"
          fill="var(--muted-foreground)"
        >
          0/0
        </text>
      </g>
    </svg>
  )
}
