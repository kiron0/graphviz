import { Config } from "@/config"
import type { GraphConfig, ShareableGraphState } from "@/types"
import { DEFAULT_CONFIG } from "@/utils/constants/editor"
import {
  createPersistPlugin,
  decodeGraphStateFromShare,
  encodeGraphStateForShare,
  isShareableGraphState,
  loadFromLocalStorage,
  removeFromLocalStorage,
  saveToLocalStorage,
} from "@coreify/graph"

export type { ShareableGraphState } from "@/types"

const SHARE_PARAM = Config.keys.shareParam

export {
  createPersistPlugin,
  decodeGraphStateFromShare,
  encodeGraphStateForShare,
  isShareableGraphState,
  loadFromLocalStorage,
  removeFromLocalStorage,
  saveToLocalStorage,
}

const MAX_NODES = 1000
const MAX_EDGES = 5000
const MAX_LABEL_LENGTH = 64
const HEX_COLOR = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i

const NUMBER_LIMITS: Record<
  "nodeRadius" | "edgeIdealLength" | "nodeLabelFontSize" | "edgeLabelFontSize",
  [number, number]
> = {
  nodeRadius: [10, 50],
  edgeIdealLength: [30, 300],
  nodeLabelFontSize: [8, 48],
  edgeLabelFontSize: [8, 48],
}

const COLOR_KEYS = [
  "nodeBackground",
  "nodeColor",
  "edgeColor",
  "labelColor",
] as const

function clampNumber(
  value: unknown,
  [min, max]: [number, number],
  fallback: number
) {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}

function sanitizeColor(value: unknown, fallback: string) {
  if (typeof value !== "string") return fallback
  if (HEX_COLOR.test(value)) return value
  if (value === fallback) return value
  return fallback
}

function truncate(value: string) {
  return value.slice(0, MAX_LABEL_LENGTH)
}

export function sanitizeGraphConfig(config: unknown): GraphConfig {
  const source =
    config && typeof config === "object"
      ? (config as Record<string, unknown>)
      : {}
  const next = { ...DEFAULT_CONFIG }
  for (const key of Object.keys(
    NUMBER_LIMITS
  ) as (keyof typeof NUMBER_LIMITS)[]) {
    next[key] = clampNumber(
      source[key],
      NUMBER_LIMITS[key],
      DEFAULT_CONFIG[key]
    )
  }
  for (const key of COLOR_KEYS) {
    next[key] = sanitizeColor(source[key], DEFAULT_CONFIG[key])
  }
  return next
}

export function sanitizeGraphState(
  state: ShareableGraphState
): ShareableGraphState {
  const nodes = state.nodes.slice(0, MAX_NODES).map((node) => ({
    ...node,
    id: truncate(node.id),
    label: truncate(node.label),
  }))
  const ids = new Set(nodes.map((node) => node.id))
  const edges = state.edges
    .filter((edge) => ids.has(edge.source) && ids.has(edge.target))
    .slice(0, MAX_EDGES)
    .map((edge) => ({
      ...edge,
      ...(typeof edge.label === "string"
        ? { label: truncate(edge.label) }
        : {}),
    }))
  const customLabels = Object.fromEntries(
    Object.entries(state.customLabels)
      .filter(([id, label]) => ids.has(id) && typeof label === "string")
      .map(([id, label]) => [id, truncate(label)])
  )
  const canvasSize =
    state.canvasSize &&
    Number.isFinite(state.canvasSize.width) &&
    Number.isFinite(state.canvasSize.height)
      ? {
          width: Math.min(8192, Math.max(0, state.canvasSize.width)),
          height: Math.min(8192, Math.max(0, state.canvasSize.height)),
        }
      : undefined

  return {
    nodes,
    edges,
    direction: state.direction,
    indexMode: state.indexMode,
    config: sanitizeGraphConfig(state.config),
    customLabels,
    ...(canvasSize ? { canvasSize } : {}),
  }
}

export function buildShareUrl(baseUrl: string, encodedState: string) {
  const url = new URL(baseUrl)
  url.search = ""
  url.hash = `${SHARE_PARAM}=${encodedState}`
  return url.toString()
}

function readShareValue(url: URL) {
  const hash = new URLSearchParams(url.hash.replace(/^#/, ""))
  return hash.get(SHARE_PARAM) ?? url.searchParams.get(SHARE_PARAM)
}

export function getSharedGraphFromUrl(urlValue: string) {
  try {
    const raw = readShareValue(new URL(urlValue))
    if (!raw) return null
    return sanitizeGraphState(decodeGraphStateFromShare(raw))
  } catch {
    return null
  }
}

export function stripShareFromUrl(urlValue: string) {
  const url = new URL(urlValue)
  const hash = new URLSearchParams(url.hash.replace(/^#/, ""))
  if (!hash.has(SHARE_PARAM) && !url.searchParams.has(SHARE_PARAM)) {
    return null
  }
  hash.delete(SHARE_PARAM)
  url.searchParams.delete(SHARE_PARAM)
  const rest = hash.toString()
  url.hash = rest ? `#${rest}` : ""
  return url.toString()
}
