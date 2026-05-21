/**
 * Polygon to Round transitions.
 * Bottom is a regular polygon, top is a circle.
 * Development uses triangulation (trilateration).
 */

import type { FlatPattern, WireframeModel, Point2D, Point3D, PolygonToRoundParams } from '../types/shapes'

const TAU = Math.PI * 2

function dist3D(a: Point3D, b: Point3D): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2)
}

function trilaterate(
  A: Point2D, B: Point2D,
  dA: number, dB: number,
  sign: number,
): Point2D {
  const dx = B.x - A.x
  const dy = B.y - A.y
  const d = Math.sqrt(dx * dx + dy * dy)
  if (d < 1e-9) return { x: A.x + dA, y: A.y }
  const x = (dA * dA - dB * dB + d * d) / (2 * d)
  const r2 = dA * dA - x * x
  const y = sign * Math.sqrt(Math.max(0, r2))
  const ux = dx / d, uy = dy / d
  const vx = -uy, vy = ux
  return { x: A.x + x * ux + y * vx, y: A.y + x * uy + y * vy }
}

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
 * Returns polygon vertices for a regular `sides`-sided polygon with circumradius `r`.
 */
function polygonVertices(sides: number, r: number): Point2D[] {
  return Array.from({ length: sides }, (_, i) => {
    const a = (i / sides) * TAU - Math.PI / 2  // start at top
    return { x: r * Math.cos(a), y: r * Math.sin(a) }
  })
}

// ── Flat Pattern ──────────────────────────────────────────────────────────────

export function polygonToRoundFlatPattern(p: PolygonToRoundParams): FlatPattern {
  if (p.sides < 3 || p.polygonDiameter <= 0 || p.topDiameter <= 0 || p.height <= 0) {
    return empty()
  }

  const polyR = p.polygonDiameter / 2
  const topR = p.topDiameter / 2
  const H = p.height
  const ox = p.offset

  // Polygon corners at z=0
  const polyVerts = polygonVertices(p.sides, polyR)

  // Arc steps per polygon face (top circle divided equally among sides)
  const ARC_STEPS = 8

  // Build polygon corners as 3D points
  const polyVerts3D: Point3D[] = polyVerts.map(v => ({ x: v.x, y: v.y, z: 0 }))

  // Top circle arc ranges: face i covers angles from i/sides to (i+1)/sides of full circle
  // The top circle has `sides * ARC_STEPS` points total
  const _topTotalPts = p.sides * ARC_STEPS

  const botRow: Point2D[] = []
  const topRowAll: Point2D[] = []
  const foldLines: [Point2D, Point2D][] = []

  let cursorX = 0

  for (let f = 0; f < p.sides; f++) {
    const b0 = polyVerts3D[f]
    const b1 = polyVerts3D[(f + 1) % p.sides]

    // Top arc: ARC_STEPS+1 points from arcStart to arcEnd (inclusive)
    const arcStart = (f / p.sides) * TAU - Math.PI / 2
    const arcEnd = ((f + 1) / p.sides) * TAU - Math.PI / 2
    const topArcPts3D: Point3D[] = Array.from({ length: ARC_STEPS + 1 }, (_, i) => {
      const a = arcStart + (i / ARC_STEPS) * (arcEnd - arcStart)
      return { x: topR * Math.cos(a) + ox, y: topR * Math.sin(a), z: H }
    })

    const baseLen = dist3D(b0, b1)
    const fb0: Point2D = { x: cursorX, y: 0 }
    const fb1: Point2D = { x: cursorX + baseLen, y: 0 }

    // Trilaterate each top arc point from b0 and b1
    const faceTop: Point2D[] = []
    faceTop.push(trilaterate(fb0, fb1, dist3D(b0, topArcPts3D[0]), dist3D(b1, topArcPts3D[0]), 1))
    for (let i = 1; i <= ARC_STEPS; i++) {
      const dFromPrev = dist3D(topArcPts3D[i - 1], topArcPts3D[i])
      const dFromB1 = dist3D(b1, topArcPts3D[i])
      faceTop.push(trilaterate(faceTop[i - 1], fb1, dFromPrev, dFromB1, -1))
    }

    if (f === 0) botRow.push(fb0)
    botRow.push(fb1)

    // Add fold line at left edge of face (skip first, it's the seam)
    if (f > 0) {
      foldLines.push([fb0, faceTop[0]])
    }

    faceTop.forEach(pt => topRowAll.push(pt))

    cursorX += baseLen
  }

  const outline: Point2D[] = [...botRow, ...[...topRowAll].reverse()]

  return {
    outline,
    foldLines,
    seamLine: [botRow[0], topRowAll[0]],
    boundingBox: bbOf(outline),
  }
}

// ── Wireframe ─────────────────────────────────────────────────────────────────

export function polygonToRoundWireframe(p: PolygonToRoundParams): WireframeModel {
  if (p.sides < 3 || p.polygonDiameter <= 0 || p.topDiameter <= 0) return { edges: [] }

  const polyR = p.polygonDiameter / 2
  const topR = p.topDiameter / 2
  const H = p.height
  const ox = p.offset

  const polyVerts3D: Point3D[] = polygonVertices(p.sides, polyR).map(v => ({ x: v.x, y: v.y, z: 0 }))

  const CIRC = 32
  const topPts3D: Point3D[] = Array.from({ length: CIRC }, (_, i) => {
    const a = (i / CIRC) * TAU
    return { x: topR * Math.cos(a) + ox, y: topR * Math.sin(a), z: H }
  })

  const edges: [Point3D, Point3D][] = []

  // Polygon base
  for (let i = 0; i < p.sides; i++) {
    edges.push([polyVerts3D[i], polyVerts3D[(i + 1) % p.sides]])
  }

  // Top circle
  for (let i = 0; i < CIRC; i++) {
    edges.push([topPts3D[i], topPts3D[(i + 1) % CIRC]])
  }

  // Lines from each polygon corner to arc midpoint on top
  for (let i = 0; i < p.sides; i++) {
    const arcMidIdx = Math.round(((i + 0.5) / p.sides) * CIRC) % CIRC
    edges.push([polyVerts3D[i], topPts3D[arcMidIdx]])
  }

  return { edges }
}
