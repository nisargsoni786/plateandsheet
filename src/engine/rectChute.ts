/**
 * Rectangular Chute and Rectangle-to-Cone transitions.
 */

import type {
  FlatPattern, WireframeModel, Point2D, Point3D,
  RectChuteParams, RectToConeParams,
} from '../types/shapes'

const TAU = Math.PI * 2

// ── Helpers ───────────────────────────────────────────────────────────────────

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

// ── Rectangular Chute ─────────────────────────────────────────────────────────

/**
 * A rectangular chute / hopper with different top and bottom sizes, with optional offset.
 * The 4 faces are: front, right, back, left.
 * Each face is a trapezoid (two parallel edges of different widths).
 * Lay them side by side in the flat pattern with fold lines between adjacent faces.
 */
export function rectChuteFlatPattern(p: RectChuteParams): FlatPattern {
  if (p.height <= 0) return empty()

  // Bottom corners (z=0): bl, br, tr, tl (counterclockwise viewed from above)
  const bw = p.bottomWidth, bd = p.bottomDepth
  const tw = p.topWidth, td = p.topDepth
  const ox = p.topOffsetX, oy = p.topOffsetY
  const H = p.height

  // 3D corners
  // Bottom: b0=(-bw/2,-bd/2,0), b1=(bw/2,-bd/2,0), b2=(bw/2,bd/2,0), b3=(-bw/2,bd/2,0)
  // Top: t0=(-tw/2+ox,-td/2+oy,H), t1=(tw/2+ox,-td/2+oy,H), t2=(tw/2+ox,td/2+oy,H), t3=(-tw/2+ox,td/2+oy,H)
  const bot: Point3D[] = [
    { x: -bw / 2, y: -bd / 2, z: 0 },
    { x:  bw / 2, y: -bd / 2, z: 0 },
    { x:  bw / 2, y:  bd / 2, z: 0 },
    { x: -bw / 2, y:  bd / 2, z: 0 },
  ]
  const top: Point3D[] = [
    { x: -tw / 2 + ox, y: -td / 2 + oy, z: H },
    { x:  tw / 2 + ox, y: -td / 2 + oy, z: H },
    { x:  tw / 2 + ox, y:  td / 2 + oy, z: H },
    { x: -tw / 2 + ox, y:  td / 2 + oy, z: H },
  ]

  // 4 faces: each face has 4 corners [bot[i], bot[i+1], top[i+1], top[i]]
  // Develop each face as a trapezoid, laid side by side
  const outline: Point2D[] = []
  const foldLines: [Point2D, Point2D][] = []

  let cursorX = 0

  // For each face, compute slant lengths and develop
  const facePts: Point2D[][] = []

  for (let f = 0; f < 4; f++) {
    const b0 = bot[f]
    const b1 = bot[(f + 1) % 4]
    const t0 = top[f]
    const t1 = top[(f + 1) % 4]

    // Face trapezoid: bottom edge b0-b1, top edge t0-t1
    const bottomLen = dist3D(b0, b1)
    const topLen = dist3D(t0, t1)
    const leftSlant = dist3D(b0, t0)
    const rightSlant = dist3D(b1, t1)
    const diag = dist3D(b0, t1)  // diagonal b0-t1

    // Place b0 at (cursorX, 0), b1 at (cursorX + bottomLen, 0)
    const fb0: Point2D = { x: cursorX, y: 0 }
    const fb1: Point2D = { x: cursorX + bottomLen, y: 0 }

    // Place t0 by trilateration from fb0 and fb1
    const ft0 = trilaterate(fb0, fb1, leftSlant, diag, 1)

    // Place t1 by trilateration from fb1 and ft0
    const ft1 = trilaterate(fb1, ft0, rightSlant, topLen, -1)

    facePts.push([fb0, fb1, ft1, ft0])

    if (f > 0) {
      foldLines.push([fb0, ft0])
    }

    cursorX += bottomLen
  }

  // Build outline: bottom edges left to right, then top edges right to left
  // facePts[f] = [fb0, fb1, ft1, ft0]
  const botRow: Point2D[] = facePts.map(fp => fp[0])
  botRow.push(facePts[3][1])  // last bottom-right corner

  const topRow: Point2D[] = facePts.map(fp => fp[3])
  topRow.push(facePts[3][2])  // last top-right corner

  const fullOutline: Point2D[] = [...botRow, ...[...topRow].reverse()]

  // Seam line at left edge (face 0 left side)
  const seamLine: [Point2D, Point2D] = [facePts[0][0], facePts[0][3]]

  return {
    outline: fullOutline,
    foldLines,
    seamLine,
    boundingBox: bbOf(fullOutline),
  }
}

export function rectChuteWireframe(p: RectChuteParams): WireframeModel {
  const bw = p.bottomWidth, bd = p.bottomDepth
  const tw = p.topWidth, td = p.topDepth
  const ox = p.topOffsetX, oy = p.topOffsetY
  const H = p.height

  const bot: Point3D[] = [
    { x: -bw / 2, y: -bd / 2, z: 0 },
    { x:  bw / 2, y: -bd / 2, z: 0 },
    { x:  bw / 2, y:  bd / 2, z: 0 },
    { x: -bw / 2, y:  bd / 2, z: 0 },
  ]
  const top: Point3D[] = [
    { x: -tw / 2 + ox, y: -td / 2 + oy, z: H },
    { x:  tw / 2 + ox, y: -td / 2 + oy, z: H },
    { x:  tw / 2 + ox, y:  td / 2 + oy, z: H },
    { x: -tw / 2 + ox, y:  td / 2 + oy, z: H },
  ]

  const edges: [Point3D, Point3D][] = []
  // Bottom rect
  for (let i = 0; i < 4; i++) edges.push([bot[i], bot[(i + 1) % 4]])
  // Top rect
  for (let i = 0; i < 4; i++) edges.push([top[i], top[(i + 1) % 4]])
  // Vertical edges
  for (let i = 0; i < 4; i++) edges.push([bot[i], top[i]])

  return { edges }
}

// ── Rectangle to Cone ─────────────────────────────────────────────────────────

/**
 * Rectangle-to-Cone: square/rect base to a circular top.
 * Development: 4 triangular corner faces + 4 curved sectors (triangulated).
 * Similar approach to rect-to-round but top is always a circle.
 */
export function rectToConeFlatPattern(p: RectToConeParams): FlatPattern {
  if (p.height <= 0 || p.topDiameter <= 0) return empty()

  const bw = p.bottomWidth, bd = p.bottomDepth
  const topR = p.topDiameter / 2
  const H = p.height
  const ox = p.offset

  // Bottom corners
  const corners: Point3D[] = [
    { x: -bw / 2, y: -bd / 2, z: 0 },
    { x:  bw / 2, y: -bd / 2, z: 0 },
    { x:  bw / 2, y:  bd / 2, z: 0 },
    { x: -bw / 2, y:  bd / 2, z: 0 },
  ]

  // For each side: corner[i] → corner[i+1] at bottom, and top circle arc (CIRCLE_STEPS points)
  const CIRCLE_STEPS = 8  // points per quarter-circle arc on the top

  // For each face, we need the arc sector on the top that "belongs" to this face.
  // Face i: from corner[i] to corner[i+1] bottom edge, top arc from angle_i to angle_{i+1}
  // Face 0 (front, y=-bd/2): bottom from (-bw/2,-bd/2) to (bw/2,-bd/2), top arc 225°→315° (pointing down)
  // Face 1 (right, x=bw/2): bottom from (bw/2,-bd/2) to (bw/2,bd/2), top arc 315°→45°
  // Face 2 (back, y=bd/2): bottom from (bw/2,bd/2) to (-bw/2,bd/2), top arc 45°→135°
  // Face 3 (left, x=-bw/2): bottom from (-bw/2,bd/2) to (-bw/2,-bd/2), top arc 135°→225°

  const arcStarts = [
    -Math.PI + Math.PI / 4,    // 225°
    -Math.PI / 4,              // 315°
    Math.PI / 4,               // 45°
    3 * Math.PI / 4,           // 135°
  ]

  // Build all flat 3D→2D strips and collect outline + fold lines
  const allFlatPts: Point2D[] = []
  const foldLines: [Point2D, Point2D][] = []

  let cursorX = 0

  for (let f = 0; f < 4; f++) {
    const b0 = corners[f]
    const b1 = corners[(f + 1) % 4]

    // Top arc for this face: CIRCLE_STEPS+1 points from arcStarts[f] to arcStarts[(f+1)%4]
    const arcStart = arcStarts[f]
    const _arcEnd = arcStarts[(f + 1) % 4] + (f === 1 ? TAU / 4 : 0)
    // Simpler: just compute angle span
    // Each face covers 90° of the circle
    const topArcPts: Point3D[] = Array.from({ length: CIRCLE_STEPS + 1 }, (_, i) => {
      const a = arcStart + (i / CIRCLE_STEPS) * (Math.PI / 2)
      return { x: topR * Math.cos(a) + ox, y: topR * Math.sin(a), z: H }
    })

    // This face has bottom edge b0→b1 and top arc with CIRCLE_STEPS+1 points
    // triangulate: triangle fan from b0 and b1 along top arc
    // Use triangulationDevelopment-style approach:
    // bottom: [b0, b1], top: [topArcPts[0], ..., topArcPts[N]]
    // Actually lay out as a strip of triangles: (b0, topArcPts[i], topArcPts[i+1]) and (b0, b1, topArcPts[last])
    // Better: treat face as rows: bottom=[b0,b1], top=topArcPts (N+1 pts)

    // Simple development: lay b0 and b1 flat, then trilaterate each top arc pt from b0 and b1
    const faceBottom: Point2D[] = []
    const faceTop: Point2D[] = []

    // Place b0 at cursorX, b1 at cursorX + len(b0b1)
    const baseLen = dist3D(b0, b1)
    const fb0: Point2D = { x: cursorX, y: 0 }
    const fb1: Point2D = { x: cursorX + baseLen, y: 0 }
    faceBottom.push(fb0, fb1)

    // Place each top arc point by trilateration from fb0 and fb1
    for (let i = 0; i <= CIRCLE_STEPS; i++) {
      const tp = topArcPts[i]
      const dA = dist3D(b0, tp)
      const dB = dist3D(b1, tp)
      faceTop.push(trilaterate(fb0, fb1, dA, dB, 1))
    }

    // Refine top arc: consecutive top points should be at correct distance
    // Re-trilaterate using previous top point and bottom point
    for (let i = 1; i <= CIRCLE_STEPS; i++) {
      const dFromPrev = dist3D(topArcPts[i - 1], topArcPts[i])
      const dFromB1 = dist3D(b1, topArcPts[i])
      faceTop[i] = trilaterate(faceTop[i - 1], fb1, dFromPrev, dFromB1, -1)
    }

    // Collect fold line at left side of face (except first face)
    if (f > 0) {
      foldLines.push([fb0, faceTop[0]])
    }

    // Collect points for this face
    if (f === 0) {
      allFlatPts.push(fb0)
    }
    allFlatPts.push(fb1)

    // Store top pts for second pass (we'll build the top outline after)
    if (f === 0) {
      faceTop.forEach(pt => allFlatPts.push(pt))  // placeholder, we rebuild below
    }

    cursorX += baseLen
  }

  // Rebuild properly: bottom row and top row
  let cx = 0
  const botRow: Point2D[] = []
  const topRowPts: Point2D[] = []

  for (let f = 0; f < 4; f++) {
    const b0 = corners[f]
    const b1 = corners[(f + 1) % 4]
    const baseLen = dist3D(b0, b1)

    const arcStart = arcStarts[f]
    const topArcPts: Point3D[] = Array.from({ length: CIRCLE_STEPS + 1 }, (_, i) => {
      const a = arcStart + (i / CIRCLE_STEPS) * (Math.PI / 2)
      return { x: topR * Math.cos(a) + ox, y: topR * Math.sin(a), z: H }
    })

    const fb0: Point2D = { x: cx, y: 0 }
    const fb1: Point2D = { x: cx + baseLen, y: 0 }

    // Trilaterate top arc from b0, b1
    const faceTop: Point2D[] = []
    for (let i = 0; i <= CIRCLE_STEPS; i++) {
      const tp = topArcPts[i]
      const dA = dist3D(b0, tp)
      const dB = dist3D(b1, tp)
      faceTop.push(trilaterate(fb0, fb1, dA, dB, 1))
    }
    for (let i = 1; i <= CIRCLE_STEPS; i++) {
      const dFromPrev = dist3D(topArcPts[i - 1], topArcPts[i])
      const dFromB1 = dist3D(b1, topArcPts[i])
      faceTop[i] = trilaterate(faceTop[i - 1], fb1, dFromPrev, dFromB1, -1)
    }

    if (f === 0) botRow.push(fb0)
    botRow.push(fb1)

    faceTop.forEach(pt => topRowPts.push(pt))

    cx += baseLen
  }

  // Outline: bottom row → top row reversed
  const outline: Point2D[] = [...botRow, ...[...topRowPts].reverse()]

  // Fold lines: between each face
  cx = 0
  const finalFoldLines: [Point2D, Point2D][] = []
  for (let f = 0; f < 4; f++) {
    const b0 = corners[f]
    const b1 = corners[(f + 1) % 4]
    const baseLen = dist3D(b0, b1)
    if (f > 0) {
      // Left edge of this face
      const fb0: Point2D = { x: cx, y: 0 }
      // top point at left of this face
      const arcStart = arcStarts[f]
      const tp0 = { x: topR * Math.cos(arcStart) + ox, y: topR * Math.sin(arcStart), z: H }
      const prevB0 = corners[f]
      const dA = dist3D(prevB0, tp0)
      const dB = dist3D(b1, tp0)
      const fb1_local: Point2D = { x: cx + baseLen, y: 0 }
      const ft0 = trilaterate(fb0, fb1_local, dA, dB, 1)
      finalFoldLines.push([fb0, ft0])
    }
    cx += baseLen
  }

  return {
    outline,
    foldLines: finalFoldLines,
    seamLine: [botRow[0], topRowPts[0]],
    boundingBox: bbOf(outline),
  }
}

export function rectToConeWireframe(p: RectToConeParams): WireframeModel {
  const bw = p.bottomWidth, bd = p.bottomDepth
  const topR = p.topDiameter / 2
  const H = p.height
  const ox = p.offset

  const corners: Point3D[] = [
    { x: -bw / 2, y: -bd / 2, z: 0 },
    { x:  bw / 2, y: -bd / 2, z: 0 },
    { x:  bw / 2, y:  bd / 2, z: 0 },
    { x: -bw / 2, y:  bd / 2, z: 0 },
  ]

  const CIRC = 32
  const topPts: Point3D[] = Array.from({ length: CIRC }, (_, i) => {
    const a = (i / CIRC) * TAU
    return { x: topR * Math.cos(a) + ox, y: topR * Math.sin(a), z: H }
  })

  const edges: [Point3D, Point3D][] = []

  // Bottom rectangle
  for (let i = 0; i < 4; i++) edges.push([corners[i], corners[(i + 1) % 4]])

  // Top circle
  for (let i = 0; i < CIRC; i++) edges.push([topPts[i], topPts[(i + 1) % CIRC]])

  // Corner-to-top circle lines (nearest arc midpoint)
  for (let c = 0; c < 4; c++) {
    const arcMid = Math.round(((c + 0.5) / 4) * CIRC) % CIRC
    edges.push([corners[c], topPts[arcMid]])
  }

  // Corner lines
  for (let c = 0; c < 4; c++) {
    const a = (c / 4) * TAU
    const nearestCirc = Math.round((a / TAU) * CIRC) % CIRC
    edges.push([corners[c], topPts[nearestCirc]])
  }

  return { edges }
}
