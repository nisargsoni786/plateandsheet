/**
 * Rectangular ducting shapes
 * - Straight rectangular duct — 4 flat panels
 * - Rectangular elbow (mitered) — two angled cuts
 * - Offset rectangular duct — S-bend
 */

import type { FlatPattern, WireframeModel, Point2D, Point3D } from '../types/shapes'

export interface RectDuctParams {
  width: number
  depth: number
  height: number
  thickness: number
}

export interface RectElbowParams {
  width: number
  depth: number
  angle: number           // total bend angle in degrees
  throatRadius: number    // inner radius of bend
  thickness: number
}

// ── Straight rectangular duct ─────────────────────────────────────────────────
// Unrolls to a single flat strip: (2*width + 2*depth) × height

export function rectDuctFlatPattern(p: RectDuctParams): FlatPattern {
  const { width, depth, height } = p
  const perimeter = 2 * (width + depth)

  const outline: Point2D[] = [
    { x: 0, y: 0 },
    { x: perimeter, y: 0 },
    { x: perimeter, y: height },
    { x: 0, y: height },
  ]

  // Fold lines at each corner
  const foldLines: [Point2D, Point2D][] = [
    [{ x: width, y: 0 }, { x: width, y: height }],
    [{ x: width + depth, y: 0 }, { x: width + depth, y: height }],
    [{ x: 2 * width + depth, y: 0 }, { x: 2 * width + depth, y: height }],
  ]

  return {
    outline,
    foldLines,
    seamLine: [{ x: 0, y: 0 }, { x: 0, y: height }],
    boundingBox: { width: perimeter, height },
  }
}

export function rectDuctWireframe(p: RectDuctParams): WireframeModel {
  const { width, depth, height } = p
  const hw = width / 2, hd = depth / 2
  const edges: [Point3D, Point3D][] = []

  const bottom: Point3D[] = [
    { x: -hw, y: -hd, z: 0 }, { x: hw, y: -hd, z: 0 },
    { x: hw, y: hd, z: 0 },  { x: -hw, y: hd, z: 0 },
  ]
  const top: Point3D[] = bottom.map(b => ({ ...b, z: height }))

  for (let i = 0; i < 4; i++) {
    edges.push([bottom[i], bottom[(i + 1) % 4]])
    edges.push([top[i], top[(i + 1) % 4]])
    edges.push([bottom[i], top[i]])
  }
  return { edges }
}

// ── Rectangular elbow ─────────────────────────────────────────────────────────
// Each face of a rectangular elbow unrolls as a trapezoid.
// We output the 4 panels laid out side by side.

export function rectElbowFlatPattern(p: RectElbowParams): FlatPattern {
  const { width, depth, angle, throatRadius } = p
  const angleRad = (angle * Math.PI) / 180
  const heelRadius = throatRadius + width

  // Arc lengths on throat and heel
  const lThroat = throatRadius * angleRad
  const lHeel = heelRadius * angleRad

  // 4 panels:
  // Panel A (throat face): rectangle depth × lThroat
  // Panel B (heel face):   rectangle depth × lHeel
  // Panel C (side 1):      trapezoid: bottom=lThroat, top=lHeel (no — actually parallel sides)
  // Panel D (side 2):      same as C

  const panels: { pts: Point2D[]; label: string }[] = []
  let x = 0
  const gap = 15

  // Panel A — throat
  panels.push({
    label: 'Throat',
    pts: [
      { x, y: 0 }, { x: x + depth, y: 0 },
      { x: x + depth, y: lThroat }, { x, y: lThroat },
    ],
  })
  x += depth + gap

  // Panel B — heel
  panels.push({
    label: 'Heel',
    pts: [
      { x, y: 0 }, { x: x + depth, y: 0 },
      { x: x + depth, y: lHeel }, { x, y: lHeel },
    ],
  })
  x += depth + gap

  // Panel C & D — sides (trapezia)
  for (let s = 0; s < 2; s++) {
    panels.push({
      label: `Side ${s + 1}`,
      pts: [
        { x, y: 0 },
        { x: x + lThroat, y: 0 },
        { x: x + lHeel, y: width },
        { x, y: width },
      ],
    })
    x += Math.max(lThroat, lHeel) + gap
  }

  const outline: Point2D[] = panels.flatMap(p => [...p.pts, p.pts[0]])

  return {
    outline,
    foldLines: [],
    seamLine: null,
    boundingBox: { width: x, height: Math.max(lHeel, width) },
  }
}

export function rectElbowWireframe(p: RectElbowParams): WireframeModel {
  const { width, depth, angle, throatRadius } = p
  const angleRad = (angle * Math.PI) / 180
  const STEPS = 24
  const edges: [Point3D, Point3D][] = []
  const hd = depth / 2

  for (const r of [throatRadius, throatRadius + width]) {
    const pts0: Point3D[] = [], pts1: Point3D[] = []
    for (let i = 0; i <= STEPS; i++) {
      const a = (i / STEPS) * angleRad
      pts0.push({ x: r * Math.sin(a), y: -hd, z: r * (1 - Math.cos(a)) })
      pts1.push({ x: r * Math.sin(a), y: hd, z: r * (1 - Math.cos(a)) })
    }
    for (let i = 0; i < pts0.length - 1; i++) {
      edges.push([pts0[i], pts0[i + 1]])
      edges.push([pts1[i], pts1[i + 1]])
    }
    // Connect sides at start and end
    edges.push([pts0[0], pts1[0]])
    edges.push([pts0[STEPS], pts1[STEPS]])
  }

  return { edges }
}
