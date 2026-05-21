import type { ConeParams, FlatPattern, WireframeModel, Point2D, Point3D } from '../types/shapes'

const TAU = Math.PI * 2

export function coneFlatPattern(p: ConeParams): FlatPattern {
  const { baseDiameter, topDiameter, height } = p
  const R = baseDiameter / 2
  const r = topDiameter / 2

  if (height <= 0 || R <= 0) return empty()

  // Slant height of full cone from apex
  const slopeDiff = R - r
  const slantFull = Math.sqrt(slopeDiff * slopeDiff + height * height)

  // Slant height to top and bottom
  const apexToBase = (R * slantFull) / slopeDiff
  const apexToTop = r > 0 ? apexToBase - slantFull : 0

  // Development angle (subtended arc)
  const devAngle = r > 0
    ? TAU * R / apexToBase
    : TAU * R / apexToBase

  const STEPS = 180
  const outer: Point2D[] = []
  const inner: Point2D[] = []

  for (let i = 0; i <= STEPS; i++) {
    const a = (i / STEPS) * devAngle - devAngle / 2
    outer.push({ x: apexToBase * Math.cos(a), y: apexToBase * Math.sin(a) })
    if (r > 0) inner.push({ x: apexToTop * Math.cos(a), y: apexToTop * Math.sin(a) })
  }

  // Build outline: outer arc, then inner arc reversed (or to apex)
  const outline: Point2D[] = [
    ...outer,
    ...(r > 0 ? [...inner].reverse() : [{ x: 0, y: 0 }]),
  ]

  // Seam line: from inner end to outer end
  const seamStart = outline[0]
  const seamEnd = outline[STEPS]

  const bbox = boundingBox(outline)
  return {
    outline,
    foldLines: [],
    seamLine: [seamStart, seamEnd],
    boundingBox: bbox,
  }
}

export function coneWireframe(p: ConeParams): WireframeModel {
  const { baseDiameter, topDiameter, height } = p
  const R = baseDiameter / 2
  const r = topDiameter / 2
  const STEPS = 48
  const edges: [Point3D, Point3D][] = []

  // Base circle
  for (let i = 0; i < STEPS; i++) {
    const a0 = (i / STEPS) * TAU
    const a1 = ((i + 1) / STEPS) * TAU
    edges.push([
      { x: R * Math.cos(a0), y: R * Math.sin(a0), z: 0 },
      { x: R * Math.cos(a1), y: R * Math.sin(a1), z: 0 },
    ])
  }

  // Top circle / apex
  if (r > 0) {
    for (let i = 0; i < STEPS; i++) {
      const a0 = (i / STEPS) * TAU
      const a1 = ((i + 1) / STEPS) * TAU
      edges.push([
        { x: r * Math.cos(a0), y: r * Math.sin(a0), z: height },
        { x: r * Math.cos(a1), y: r * Math.sin(a1), z: height },
      ])
    }
  }

  // Generator lines (4 equally spaced)
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU
    const bx = R * Math.cos(a), by = R * Math.sin(a)
    const tx = r * Math.cos(a), ty = r * Math.sin(a)
    edges.push([
      { x: bx, y: by, z: 0 },
      { x: tx, y: ty, z: height },
    ])
  }

  return { edges }
}

function empty(): FlatPattern {
  return { outline: [], foldLines: [], seamLine: null, boundingBox: { width: 0, height: 0 } }
}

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
