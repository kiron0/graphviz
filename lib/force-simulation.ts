import type { GraphEdge, GraphNode } from "./graph-types"

const DAMPING = 0.88
const BASE_REPULSION = 5000
const ATTRACTION = 0.008
const CENTER_GRAVITY = 0.015
const MIN_VELOCITY = 0.001
const BASE_IDEAL_LENGTH = 100

export function simulateForces(
  nodes: GraphNode[],
  edges: GraphEdge[],
  centerX: number,
  centerY: number,
  idealLength: number
): GraphNode[] {
  if (nodes.length === 0) return nodes

  const updated = nodes.map((n) => ({ ...n }))

  // Scale repulsion with the square of idealLength so nodes spread out
  // proportionally when edge length increases
  const lengthRatio = idealLength / BASE_IDEAL_LENGTH
  const repulsion = BASE_REPULSION * lengthRatio * lengthRatio

  // Repulsion between all pairs
  for (let i = 0; i < updated.length; i++) {
    for (let j = i + 1; j < updated.length; j++) {
      const dx = updated[j].x - updated[i].x
      const dy = updated[j].y - updated[i].y
      const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 1)
      const force = repulsion / (dist * dist)
      const fx = (dx / dist) * force
      const fy = (dy / dist) * force

      if (!updated[i].fixed) {
        updated[i].vx -= fx
        updated[i].vy -= fy
      }
      if (!updated[j].fixed) {
        updated[j].vx += fx
        updated[j].vy += fy
      }
    }
  }

  // Attraction along edges — constant strength, independent of idealLength
  edges.forEach((edge) => {
    const src = updated.find((n) => n.id === edge.source)
    const tgt = updated.find((n) => n.id === edge.target)
    if (!src || !tgt) return

    const dx = tgt.x - src.x
    const dy = tgt.y - src.y
    const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 1)
    const diff = dist - idealLength
    const force = ATTRACTION * diff
    const fx = (dx / dist) * force
    const fy = (dy / dist) * force

    if (!src.fixed) {
      src.vx += fx
      src.vy += fy
    }
    if (!tgt.fixed) {
      tgt.vx -= fx
      tgt.vy -= fy
    }
  })

  // Center gravity — slightly reduce when edge length is large so nodes
  // aren't overly compressed toward the center
  const gravity = CENTER_GRAVITY / lengthRatio
  updated.forEach((node) => {
    if (!node.fixed) {
      node.vx += (centerX - node.x) * gravity
      node.vy += (centerY - node.y) * gravity
    }
  })

  // Apply velocities
  updated.forEach((node) => {
    if (!node.fixed) {
      node.vx *= DAMPING
      node.vy *= DAMPING

      if (Math.abs(node.vx) < MIN_VELOCITY) node.vx = 0
      if (Math.abs(node.vy) < MIN_VELOCITY) node.vy = 0

      node.x += node.vx
      node.y += node.vy

      // Clamp to bounds
      node.x = Math.max(30, Math.min(node.x, centerX * 2 - 30))
      node.y = Math.max(30, Math.min(node.y, centerY * 2 - 30))
    }
  })

  return updated
}
