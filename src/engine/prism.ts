import type { FlatPattern, WireframeModel, Point2D, Point3D } from '../types/shapes'

export interface PrismParams {
  shapeType: 'prism'
  sides: number        // number of sides (3-12)
  diameter: number     // circumscribed circle diameter (mm)
  height: number       // height (mm)
  thickness: number
}

export interface PyramidParams {
  shapeType: 'pyramid'
  sides: number
  diameter: number     // base circumscribed circle diameter
  height: number
  thickness: number
}

export interface PyramidFrustumParams {
  shapeType: 'pyramidFrustum'
  sides: number
  baseDiameter: number
  topDiameter: number
  height: number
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

// ── Prism ─────────────────────────────────────────────────────────────────────

export function prismFlatPattern(p: PrismParams): FlatPattern {
  if (p.sides < 3 || p.diameter <= 0 || p.height <= 0) return empty()

  const R = p.diameter / 2
  const chord = 2 * R * Math.sin(Math.PI / p.sides)
  const totalWidth = p.sides * chord

  // Rectangle outline
  const outline: Point2D[] = [
    { x: 0, y: 0 },
    { x: totalWidth, y: 0 },
    { x: totalWidth, y: p.height },
    { x: 0, y: p.height },
  ]

  // Fold lines: vertical at each face boundary
  const foldLines: [Point2D, Point2D][] = []
  for (let i = 1; i < p.sides; i++) {
    const x = i * chord
    foldLines.push([{ x, y: 0 }, { x, y: p.height }])
  }

  return {
    outline,
    foldLines,
    seamLine: null,
    boundingBox: { width: totalWidth, height: p.height },
  }
}

export function prismWireframe(p: PrismParams): WireframeModel {
  if (p.sides < 3 || p.diameter <= 0) return { edges: [] }

  const R = p.diameter / 2
  const edges: [Point3D, Point3D][] = []

  // Build polygon vertices
  const verts: Point3D[] = []
  for (let i = 0; i < p.sides; i++) {
    const angle = (2 * Math.PI * i) / p.sides - Math.PI / 2
    verts.push({ x: R * Math.cos(angle), y: R * Math.sin(angle), z: 0 })
  }

  // Bottom polygon edges
  for (let i = 0; i < p.sides; i++) {
    const a = verts[i]
    const b = verts[(i + 1) % p.sides]
    edges.push([a, b])
    // Top polygon edges
    edges.push([{ x: a.x, y: a.y, z: p.height }, { x: b.x, y: b.y, z: p.height }])
    // Vertical edges
    edges.push([a, { x: a.x, y: a.y, z: p.height }])
  }

  return { edges }
}

// ── Pyramid ───────────────────────────────────────────────────────────────────

export function pyramidFlatPattern(p: PyramidParams): FlatPattern {
  if (p.sides < 3 || p.diameter <= 0 || p.height <= 0) return empty()

  const R = p.diameter / 2
  const apothem = R * Math.cos(Math.PI / p.sides)
  const slantHeight = Math.sqrt(apothem * apothem + p.height * p.height)
  const chord = 2 * R * Math.sin(Math.PI / p.sides)

  // Fan layout from virtual apex at (0, 0)
  const halfAngle = Math.asin(chord / (2 * slantHeight))
  const faceAngle = 2 * halfAngle
  const totalFanAngle = p.sides * faceAngle

  // Base points around the fan
  const basePoints: Point2D[] = []
  for (let i = 0; i <= p.sides; i++) {
    const a = -totalFanAngle / 2 + i * faceAngle
    basePoints.push({
      x: slantHeight * Math.sin(a),
      y: -slantHeight * Math.cos(a),
    })
  }

  // Outline: apex, then arc of base points, close
  const apex: Point2D = { x: 0, y: 0 }
  const outline: Point2D[] = [apex, ...basePoints]

  // Fold lines: slant edges from apex to each intermediate base point
  const foldLines: [Point2D, Point2D][] = []
  for (let i = 1; i < p.sides; i++) {
    foldLines.push([apex, basePoints[i]])
  }

  return {
    outline,
    foldLines,
    seamLine: [apex, basePoints[0]],
    boundingBox: boundingBox(outline),
  }
}

export function pyramidWireframe(p: PyramidParams): WireframeModel {
  if (p.sides < 3 || p.diameter <= 0) return { edges: [] }

  const R = p.diameter / 2
  const edges: [Point3D, Point3D][] = []

  const baseVerts: Point3D[] = []
  for (let i = 0; i < p.sides; i++) {
    const angle = (2 * Math.PI * i) / p.sides - Math.PI / 2
    baseVerts.push({ x: R * Math.cos(angle), y: R * Math.sin(angle), z: 0 })
  }

  const apex: Point3D = { x: 0, y: 0, z: p.height }

  // Base polygon edges
  for (let i = 0; i < p.sides; i++) {
    edges.push([baseVerts[i], baseVerts[(i + 1) % p.sides]])
    edges.push([baseVerts[i], apex])
  }

  return { edges }
}

// ── Pyramid Frustum ───────────────────────────────────────────────────────────

export function pyramidFrustumFlatPattern(p: PyramidFrustumParams): FlatPattern {
  if (p.sides < 3 || p.baseDiameter <= 0 || p.topDiameter <= 0 || p.height <= 0) return empty()
  if (p.topDiameter >= p.baseDiameter) return empty()

  const Rb = p.baseDiameter / 2
  const Rt = p.topDiameter / 2
  const n = p.sides

  const apothemB = Rb * Math.cos(Math.PI / n)
  const apothemT = Rt * Math.cos(Math.PI / n)

  // Full pyramid height using similar triangles
  const virtualHeight = (p.height * apothemB) / (apothemB - apothemT)

  // Slant heights from virtual apex
  const fullSlant = Math.sqrt(apothemB * apothemB + virtualHeight * virtualHeight)
  const shortSlant = Math.sqrt(apothemT * apothemT + (virtualHeight - p.height) * (virtualHeight - p.height))

  const chordB = 2 * Rb * Math.sin(Math.PI / n)
  const halfAngle = Math.asin(chordB / (2 * fullSlant))
  const faceAngle = 2 * halfAngle
  const totalFanAngle = n * faceAngle

  // Build outer and inner arc points
  const outerPts: Point2D[] = []
  const innerPts: Point2D[] = []

  for (let i = 0; i <= n; i++) {
    const a = -totalFanAngle / 2 + i * faceAngle
    outerPts.push({ x: fullSlant * Math.sin(a), y: -fullSlant * Math.cos(a) })
    innerPts.push({ x: shortSlant * Math.sin(a), y: -shortSlant * Math.cos(a) })
  }

  // Outline: outer arc left→right + right edge down to inner + inner arc right→left + left edge up
  const outline: Point2D[] = [
    ...outerPts,
    ...innerPts.slice().reverse(),
  ]

  // Fold lines: radial lines from inner to outer at each face boundary (excluding ends)
  const foldLines: [Point2D, Point2D][] = []
  for (let i = 1; i < n; i++) {
    foldLines.push([innerPts[i], outerPts[i]])
  }

  return {
    outline,
    foldLines,
    seamLine: [outerPts[0], innerPts[0]],
    boundingBox: boundingBox(outline),
  }
}

export function pyramidFrustumWireframe(p: PyramidFrustumParams): WireframeModel {
  if (p.sides < 3 || p.baseDiameter <= 0) return { edges: [] }

  const Rb = p.baseDiameter / 2
  const Rt = p.topDiameter / 2
  const n = p.sides
  const edges: [Point3D, Point3D][] = []

  const baseVerts: Point3D[] = []
  const topVerts: Point3D[] = []

  for (let i = 0; i < n; i++) {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2
    baseVerts.push({ x: Rb * Math.cos(angle), y: Rb * Math.sin(angle), z: 0 })
    topVerts.push({ x: Rt * Math.cos(angle), y: Rt * Math.sin(angle), z: p.height })
  }

  for (let i = 0; i < n; i++) {
    edges.push([baseVerts[i], baseVerts[(i + 1) % n]])
    edges.push([topVerts[i], topVerts[(i + 1) % n]])
    edges.push([baseVerts[i], topVerts[i]])
  }

  return { edges }
}
