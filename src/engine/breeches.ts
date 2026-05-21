/**
 * Breeches (Y-Piece) fitting.
 * One inlet cylinder splits into two outlet cylinders at branchAngle from centerline.
 * Development: two mirrored half-patterns, each being a truncated cylinder with angled cut.
 */

import type { FlatPattern, WireframeModel, Point2D, Point3D, BreechesParams } from '../types/shapes'

const TAU = Math.PI * 2

function bbOf(pts: Point2D[]): { width: number; height: number } {
  if (!pts.length) return { width: 0, height: 0 }
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
  for (const p of pts) {
    if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x
    if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y
  }
  return { width: maxX - minX, height: maxY - minY }
}

function empty(): FlatPattern {
  return { outline: [], foldLines: [], seamLine: null, boundingBox: { width: 0, height: 0 } }
}

/**
 * Develop one branch cylinder with an oblique cut at one end.
 * The miter angle theta is the half-angle between the branch and the inlet axis.
 * Outlet cylinder has diameter `d` and height = h + d/2 * tan(theta) * sin(a) varies.
 *
 * Flat development: unroll circumference, height varies as:
 *   h(a) = baseHeight + (d/2) * tan(theta) * cos(a)
 * where a = angle around cross-section.
 */
function developBranch(
  diameter: number,
  baseHeight: number,
  miterAngle: number,  // half-angle, radians
  N: number,
  offsetX: number,
): { outline: Point2D[]; seam: [Point2D, Point2D] } {
  const R = diameter / 2
  const circumference = Math.PI * diameter
  const stepAngle = TAU / N

  const pts: Point2D[] = []
  for (let i = 0; i <= N; i++) {
    const a = i * stepAngle
    const x = (a / TAU) * circumference + offsetX
    // Height variation due to miter cut: h(a) = baseHeight + R * tan(miterAngle) * cos(a - π)
    // At a=0 (seam), height is minimum; at a=π, height is maximum
    const h = baseHeight + R * Math.tan(miterAngle) * (1 - Math.cos(a))
    pts.push({ x, y: h })
  }

  // Outline: bottom edge (y=0), right side, angled top, left side
  const outline: Point2D[] = [
    { x: offsetX, y: 0 },
    { x: offsetX + circumference, y: 0 },
    ...pts.slice().reverse(),
  ]

  const seam: [Point2D, Point2D] = [
    { x: offsetX, y: 0 },
    { x: offsetX, y: pts[0].y },
  ]

  return { outline, seam }
}

// ── Flat Pattern ──────────────────────────────────────────────────────────────

export function breechesFlatPattern(p: BreechesParams): FlatPattern {
  if (p.inletDiameter <= 0 || p.outletDiameter <= 0 || p.height <= 0) return empty()

  const theta = (p.branchAngle * Math.PI) / 180  // half-angle from centerline
  const outletCirc = Math.PI * p.outletDiameter
  const N = 36

  const GAP = 20  // gap between patterns

  // Develop two branches side by side
  const branch1 = developBranch(p.outletDiameter, p.height, theta, N, 0)
  const branch2 = developBranch(p.outletDiameter, p.height, theta, N, outletCirc + GAP)

  // Mirror branch2 for symmetric layout
  const branch2Mirror: Point2D[] = branch2.outline.map(pt => ({
    x: pt.x,
    y: pt.y,
  }))

  // Offset branch2 vertically to mirror (flip y)
  const b2MaxH = branch2.outline.reduce((m, pt) => Math.max(m, pt.y), 0)
  const mirroredPts: Point2D[] = branch2.outline.map(pt => ({
    x: pt.x,
    y: b2MaxH - pt.y,
  }))

  const allPts: Point2D[] = [...branch1.outline, ...mirroredPts]

  return {
    outline: branch1.outline,
    foldLines: [],
    seamLine: branch1.seam,
    boundingBox: bbOf(allPts),
  }
}

// ── Wireframe ─────────────────────────────────────────────────────────────────

export function breechesWireframe(p: BreechesParams): WireframeModel {
  if (p.inletDiameter <= 0 || p.outletDiameter <= 0 || p.height <= 0) return { edges: [] }

  const theta = (p.branchAngle * Math.PI) / 180  // half-angle
  const H = p.height
  const Ri = p.inletDiameter / 2
  const Ro = p.outletDiameter / 2
  const CIRC = 24
  const edges: [Point3D, Point3D][] = []

  // Inlet cylinder: from z=-H to z=0, centered at origin
  for (let i = 0; i < CIRC; i++) {
    const a0 = (i / CIRC) * TAU, a1 = ((i + 1) / CIRC) * TAU
    edges.push([
      { x: Ri * Math.cos(a0), y: Ri * Math.sin(a0), z: -H },
      { x: Ri * Math.cos(a1), y: Ri * Math.sin(a1), z: -H },
    ])
    edges.push([
      { x: Ri * Math.cos(a0), y: Ri * Math.sin(a0), z: 0 },
      { x: Ri * Math.cos(a1), y: Ri * Math.sin(a1), z: 0 },
    ])
  }

  // Outlet 1: angled up-right at +theta from z-axis
  // Center axis: direction (sin(theta), 0, cos(theta))
  // Outlet starts at z=0, goes H up along its axis
  const cosT = Math.cos(theta), sinT = Math.sin(theta)

  for (let branch of [-1, 1]) {
    // Outlet branch center at z=0, extends in direction (branch * sinT, 0, cosT)
    const dx = branch * sinT, dz = cosT
    for (let i = 0; i < CIRC; i++) {
      const a0 = (i / CIRC) * TAU, a1 = ((i + 1) / CIRC) * TAU

      // Base circle of outlet at z=0
      const p0: Point3D = { x: Ro * Math.cos(a0), y: Ro * Math.sin(a0), z: 0 }
      const p1: Point3D = { x: Ro * Math.cos(a1), y: Ro * Math.sin(a1), z: 0 }
      edges.push([p0, p1])

      // Top circle (endpoint of outlet along axis by H)
      const endX = H * dx, endZ = H * dz
      const q0: Point3D = { x: endX + Ro * Math.cos(a0), y: Ro * Math.sin(a0), z: endZ }
      const q1: Point3D = { x: endX + Ro * Math.cos(a1), y: Ro * Math.sin(a1), z: endZ }
      edges.push([q0, q1])

      // Vertical lines every 6 pts
      if (i % 6 === 0) edges.push([p0, q0])
    }
  }

  return { edges }
}
