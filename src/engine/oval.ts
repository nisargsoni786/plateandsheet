import type { FlatPattern, WireframeModel, Point2D, Point3D, OvalToRectParams } from '../types/shapes'

export interface OvalCylinderParams {
  shapeType: 'ovalCylinder'
  ovalWidth: number   // full width (total, not just straight portion)
  ovalDepth: number   // minor diameter = circle diameter at ends
  height: number
  thickness: number
}

export interface OvalToRoundParams {
  shapeType: 'ovalToRound'
  ovalWidth: number
  ovalDepth: number
  topDiameter: number
  height: number
  offset: number
  thickness: number
}

export interface OvalToOvalParams {
  shapeType: 'ovalToOval'
  bottomWidth: number
  bottomDepth: number
  topWidth: number
  topDepth: number
  height: number
  offset: number
  thickness: number
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function boundingBox(pts: Point2D[]): { width: number; height: number } {
  if (!pts.length) return { width: 0, height: 0 }
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
  for (const p of pts) {
    if (p.x < minX) minX = p.x
    if (p.x > maxX) maxX = p.x
    if (p.y < minY) minY = p.y
    if (p.y > maxY) maxY = p.y
  }
  return { width: maxX - minX, height: maxY - minY }
}

function empty(): FlatPattern {
  return { outline: [], foldLines: [], seamLine: null, boundingBox: { width: 0, height: 0 } }
}

function dist3D(a: Point3D, b: Point3D): number {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2)
}

/**
 * Sample n equally-spaced points around an oval perimeter.
 * Oval: two semicircles of radius R=ovalDepth/2 connected by two straight sections of
 * length straightLen = ovalWidth - ovalDepth, centered at origin.
 */
function sampleOval(ovalWidth: number, ovalDepth: number, n: number): Point2D[] {
  const R = ovalDepth / 2
  const straightLen = ovalWidth - ovalDepth
  const perimeter = Math.PI * ovalDepth + 2 * straightLen
  const step = perimeter / n
  const pts: Point2D[] = []

  // Oval segments (in order going counter-clockwise from rightmost point):
  // Segment 1: right semicircle, angle -π/2 → π/2, center at (straightLen/2, 0)
  // Segment 2: top straight, from (straightLen/2, R) to (-straightLen/2, R)
  // Segment 3: left semicircle, angle π/2 → 3π/2, center at (-straightLen/2, 0)
  // Segment 4: bottom straight, from (-straightLen/2, -R) to (straightLen/2, -R)

  const cx1 = straightLen / 2
  const cx2 = -straightLen / 2

  let traveled = 0
  for (let i = 0; i < n; i++) {
    const s = i * step
    let rem = s

    // Right semicircle: length = π*R
    const rightSemiLen = Math.PI * R
    if (rem < rightSemiLen) {
      const a = -Math.PI / 2 + (rem / rightSemiLen) * Math.PI
      pts.push({ x: cx1 + R * Math.cos(a), y: R * Math.sin(a) })
      continue
    }
    rem -= rightSemiLen

    // Top straight: length = straightLen
    if (rem < straightLen) {
      pts.push({ x: cx1 - rem, y: R })
      continue
    }
    rem -= straightLen

    // Left semicircle: length = π*R
    if (rem < rightSemiLen) {
      const a = Math.PI / 2 + (rem / rightSemiLen) * Math.PI
      pts.push({ x: cx2 + R * Math.cos(a), y: R * Math.sin(a) })
      continue
    }
    rem -= rightSemiLen

    // Bottom straight: length = straightLen
    pts.push({ x: cx2 + rem, y: -R })
  }

  // suppress unused variable warning
  void traveled

  return pts
}

/**
 * Triangulation development: lay a strip of triangles flat.
 * bottom[i] and top[i] are corresponding perimeter points in 3D.
 * Both arrays must have the same length N.
 */
function triangulationDevelopment(bottom: Point3D[], top: Point3D[]): FlatPattern {
  const N = bottom.length
  if (N < 2) return empty()

  const flatBot: Point2D[] = new Array(N)
  const flatTop: Point2D[] = new Array(N)

  // Place first two bottom points
  const d00 = dist3D(bottom[0], bottom[1])
  flatBot[0] = { x: 0, y: 0 }
  flatBot[1] = { x: d00, y: 0 }

  // Place top[0] using distances to bottom[0] and bottom[1]
  const dB0T0 = dist3D(bottom[0], top[0])
  const dB1T0 = dist3D(bottom[1], top[0])
  flatTop[0] = trilaterate(flatBot[0], flatBot[1], dB0T0, dB1T0, 1)

  // For each subsequent quad: bottom[i], bottom[i+1], top[i], top[i+1]
  for (let i = 0; i < N - 1; i++) {
    const dBiBi1 = dist3D(bottom[i], bottom[(i + 1) % N])
    const dTiTi1 = dist3D(top[i], top[(i + 1) % N])
    const dBi1Ti1 = dist3D(bottom[(i + 1) % N], top[(i + 1) % N])
    const dBiTi1 = dist3D(bottom[i], top[(i + 1) % N])

    // Place bottom[i+1] using bottom[i] and top[i] as anchor
    if (i + 1 < N) {
      flatBot[i + 1] = trilaterate(flatBot[i], flatTop[i], dBiBi1, dBiTi1, -1)
    }

    // Place top[i+1] using bottom[i+1] and top[i] as anchor
    flatTop[(i + 1) % N] = trilaterate(flatBot[(i + 1) % N], flatTop[i], dBi1Ti1, dTiTi1, 1)
  }

  // Build outline: bottom row left to right, then top row right to left
  const outline: Point2D[] = [...flatBot, ...[...flatTop].reverse()]

  return {
    outline,
    foldLines: [],
    seamLine: [flatBot[0], flatTop[0]],
    boundingBox: boundingBox(outline),
  }
}

/**
 * Given two known flat points A and B, and distances dA and dB to unknown point C,
 * find C. sign = +1 or -1 to pick one of the two solutions.
 */
function trilaterate(A: Point2D, B: Point2D, dA: number, dB: number, sign: number): Point2D {
  const dx = B.x - A.x
  const dy = B.y - A.y
  const d = Math.sqrt(dx * dx + dy * dy)

  if (d < 1e-9) {
    // Degenerate: A and B are the same point, just place C at distance dA from A
    return { x: A.x + dA, y: A.y }
  }

  // x along AB, y perpendicular
  const x = (dA * dA - dB * dB + d * d) / (2 * d)
  const r2 = dA * dA - x * x
  const y = sign * Math.sqrt(Math.max(0, r2))

  // Rotate back to global frame
  const ux = dx / d, uy = dy / d
  const vx = -uy, vy = ux  // perpendicular unit vector

  return {
    x: A.x + x * ux + y * vx,
    y: A.y + x * uy + y * vy,
  }
}

// ── Oval Cylinder ─────────────────────────────────────────────────────────────

export function ovalCylinderFlatPattern(p: OvalCylinderParams): FlatPattern {
  if (p.ovalWidth <= 0 || p.ovalDepth <= 0 || p.height <= 0) return empty()
  if (p.ovalDepth > p.ovalWidth) return empty()

  const R = p.ovalDepth / 2
  const straightLen = p.ovalWidth - p.ovalDepth
  const perimeter = Math.PI * p.ovalDepth + 2 * straightLen

  // Transition positions along the perimeter (4 quadrant boundaries)
  const q1 = (Math.PI / 2) * R                 // end of 1st quarter-circle (right bottom)
  const q2 = q1 + straightLen                   // end of 1st straight (top right)
  const q3 = q2 + Math.PI * R                   // end of left semicircle
  const q4 = q3 + straightLen                   // end of 2nd straight = perimeter

  const outline: Point2D[] = [
    { x: 0, y: 0 },
    { x: perimeter, y: 0 },
    { x: perimeter, y: p.height },
    { x: 0, y: p.height },
  ]

  const foldLines: [Point2D, Point2D][] = [
    [{ x: q1, y: 0 }, { x: q1, y: p.height }],
    [{ x: q2, y: 0 }, { x: q2, y: p.height }],
    [{ x: q3, y: 0 }, { x: q3, y: p.height }],
    [{ x: q4, y: 0 }, { x: q4, y: p.height }],
  ]

  return {
    outline,
    foldLines,
    seamLine: [{ x: 0, y: 0 }, { x: 0, y: p.height }],
    boundingBox: { width: perimeter, height: p.height },
  }
}

export function ovalCylinderWireframe(p: OvalCylinderParams): WireframeModel {
  if (p.ovalWidth <= 0 || p.ovalDepth <= 0) return { edges: [] }

  const N = 72
  const pts = sampleOval(p.ovalWidth, p.ovalDepth, N)
  const edges: [Point3D, Point3D][] = []

  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N
    const a: Point3D = { x: pts[i].x, y: pts[i].y, z: 0 }
    const b: Point3D = { x: pts[j].x, y: pts[j].y, z: 0 }
    const at: Point3D = { x: pts[i].x, y: pts[i].y, z: p.height }
    const bt: Point3D = { x: pts[j].x, y: pts[j].y, z: p.height }

    edges.push([a, b])        // bottom
    edges.push([at, bt])      // top
    edges.push([a, at])       // vertical
  }

  return { edges }
}

// ── Oval to Round ─────────────────────────────────────────────────────────────

export function ovalToRoundFlatPattern(p: OvalToRoundParams): FlatPattern {
  if (p.ovalWidth <= 0 || p.ovalDepth <= 0 || p.topDiameter <= 0 || p.height <= 0) return empty()

  const N = 36
  const botPts2D = sampleOval(p.ovalWidth, p.ovalDepth, N)
  const topRad = p.topDiameter / 2

  const botPts3D: Point3D[] = botPts2D.map(pt => ({ x: pt.x, y: pt.y, z: 0 }))
  const topPts3D: Point3D[] = Array.from({ length: N }, (_, i) => {
    const a = (2 * Math.PI * i) / N
    return { x: topRad * Math.cos(a) + p.offset, y: topRad * Math.sin(a), z: p.height }
  })

  return triangulationDevelopment(botPts3D, topPts3D)
}

export function ovalToRoundWireframe(p: OvalToRoundParams): WireframeModel {
  if (p.ovalWidth <= 0 || p.ovalDepth <= 0 || p.topDiameter <= 0) return { edges: [] }

  const N = 36
  const botPts2D = sampleOval(p.ovalWidth, p.ovalDepth, N)
  const topRad = p.topDiameter / 2
  const edges: [Point3D, Point3D][] = []

  const botPts3D: Point3D[] = botPts2D.map(pt => ({ x: pt.x, y: pt.y, z: 0 }))
  const topPts3D: Point3D[] = Array.from({ length: N }, (_, i) => {
    const a = (2 * Math.PI * i) / N
    return { x: topRad * Math.cos(a) + p.offset, y: topRad * Math.sin(a), z: p.height }
  })

  // Bottom oval, top circle, connecting lines (every 3rd)
  for (let i = 0; i < N; i++) {
    edges.push([botPts3D[i], botPts3D[(i + 1) % N]])
    edges.push([topPts3D[i], topPts3D[(i + 1) % N]])
    if (i % 3 === 0) edges.push([botPts3D[i], topPts3D[i]])
  }

  return { edges }
}

// ── Oval to Oval ──────────────────────────────────────────────────────────────

export function ovalToOvalFlatPattern(p: OvalToOvalParams): FlatPattern {
  if (p.bottomWidth <= 0 || p.bottomDepth <= 0 || p.topWidth <= 0 || p.topDepth <= 0 || p.height <= 0) {
    return empty()
  }

  const N = 36
  const botPts2D = sampleOval(p.bottomWidth, p.bottomDepth, N)
  const topPts2D = sampleOval(p.topWidth, p.topDepth, N)

  const botPts3D: Point3D[] = botPts2D.map(pt => ({ x: pt.x, y: pt.y, z: 0 }))
  const topPts3D: Point3D[] = topPts2D.map(pt => ({
    x: pt.x + p.offset,
    y: pt.y,
    z: p.height,
  }))

  return triangulationDevelopment(botPts3D, topPts3D)
}

export function ovalToOvalWireframe(p: OvalToOvalParams): WireframeModel {
  if (p.bottomWidth <= 0 || p.bottomDepth <= 0 || p.topWidth <= 0 || p.topDepth <= 0) {
    return { edges: [] }
  }

  const N = 36
  const botPts2D = sampleOval(p.bottomWidth, p.bottomDepth, N)
  const topPts2D = sampleOval(p.topWidth, p.topDepth, N)

  const botPts3D: Point3D[] = botPts2D.map(pt => ({ x: pt.x, y: pt.y, z: 0 }))
  const topPts3D: Point3D[] = topPts2D.map(pt => ({
    x: pt.x + p.offset,
    y: pt.y,
    z: p.height,
  }))

  const edges: [Point3D, Point3D][] = []
  for (let i = 0; i < N; i++) {
    edges.push([botPts3D[i], botPts3D[(i + 1) % N]])
    edges.push([topPts3D[i], topPts3D[(i + 1) % N]])
    if (i % 3 === 0) edges.push([botPts3D[i], topPts3D[i]])
  }

  return { edges }
}

// ── Oval to Rectangle ─────────────────────────────────────────────────────────

/**
 * Oval bottom to rectangle top transition.
 * Development: triangulate oval perimeter to rectangle perimeter using trilateration.
 */
export function ovalToRectFlatPattern(p: OvalToRectParams): FlatPattern {
  if (p.ovalWidth <= 0 || p.ovalDepth <= 0 || p.rectWidth <= 0 || p.rectDepth <= 0 || p.height <= 0) {
    return empty()
  }

  const N = 36
  const botPts2D = sampleOval(p.ovalWidth, p.ovalDepth, N)

  // Sample the rectangle perimeter with N evenly-spaced points
  const rw = p.rectWidth, rd = p.rectDepth
  const ox = p.offset
  const rectPerim = 2 * (rw + rd)
  const topPts2D: Point2D[] = Array.from({ length: N }, (_, i) => {
    const s = (i / N) * rectPerim
    let x: number, y: number

    if (s < rw / 2) {
      // bottom edge, right half
      x = s; y = -rd / 2
    } else if (s < rw / 2 + rd) {
      // right edge
      x = rw / 2; y = -rd / 2 + (s - rw / 2)
    } else if (s < rw / 2 + rd + rw) {
      // top edge
      x = rw / 2 - (s - rw / 2 - rd); y = rd / 2
    } else if (s < rw / 2 + rd + rw + rd) {
      // left edge
      x = -rw / 2; y = rd / 2 - (s - rw / 2 - rd - rw)
    } else {
      // bottom edge, left half
      x = -rw / 2 + (s - rw / 2 - rd - rw - rd); y = -rd / 2
    }

    return { x: x + ox, y }
  })

  const botPts3D: Point3D[] = botPts2D.map(pt => ({ x: pt.x, y: pt.y, z: 0 }))
  const topPts3D: Point3D[] = topPts2D.map(pt => ({ x: pt.x, y: pt.y, z: p.height }))

  return triangulationDevelopment(botPts3D, topPts3D)
}

export function ovalToRectWireframe(p: OvalToRectParams): WireframeModel {
  if (p.ovalWidth <= 0 || p.ovalDepth <= 0 || p.rectWidth <= 0 || p.rectDepth <= 0) {
    return { edges: [] }
  }

  const N = 36
  const botPts2D = sampleOval(p.ovalWidth, p.ovalDepth, N)
  const botPts3D: Point3D[] = botPts2D.map(pt => ({ x: pt.x, y: pt.y, z: 0 }))

  const rw = p.rectWidth, rd = p.rectDepth, ox = p.offset, H = p.height
  const rectCorners: Point3D[] = [
    { x: -rw / 2 + ox, y: -rd / 2, z: H },
    { x:  rw / 2 + ox, y: -rd / 2, z: H },
    { x:  rw / 2 + ox, y:  rd / 2, z: H },
    { x: -rw / 2 + ox, y:  rd / 2, z: H },
  ]

  const edges: [Point3D, Point3D][] = []
  for (let i = 0; i < N; i++) {
    edges.push([botPts3D[i], botPts3D[(i + 1) % N]])
  }
  for (let i = 0; i < 4; i++) {
    edges.push([rectCorners[i], rectCorners[(i + 1) % 4]])
  }
  // Connect oval to rect corners
  for (let i = 0; i < N; i += Math.floor(N / 4)) {
    edges.push([botPts3D[i], rectCorners[Math.floor(i / (N / 4)) % 4]])
  }

  return { edges }
}
