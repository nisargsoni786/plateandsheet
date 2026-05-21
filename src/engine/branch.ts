/**
 * Pipe-to-pipe branch (tee / lateral)
 * The branch pipe intersects a larger header pipe at a given angle.
 * The branch end that meets the header is shaped as a saddle curve.
 * Development uses triangulation (approximate).
 */

import type { BranchParams, FlatPattern, WireframeModel, Point2D, Point3D } from '../types/shapes'

const TAU = Math.PI * 2

export function branchFlatPattern(p: BranchParams): FlatPattern {
  const { headerDiameter, branchDiameter, branchAngle } = p
  const Rh = headerDiameter / 2
  const Rb = branchDiameter / 2
  const angleRad = (branchAngle * Math.PI) / 180
  const STEPS = 180
  const outline: Point2D[] = []

  // For each angular position around the branch circumference,
  // compute the saddle height = the distance from the flat cut
  // to the intersection curve on the header surface.
  for (let i = 0; i <= STEPS; i++) {
    const theta = (i / STEPS) * TAU
    const x = (i / STEPS) * Math.PI * branchDiameter  // unrolled x

    // Point on branch surface at angle theta
    const bx = Rb * Math.cos(theta)
    const by = Rb * Math.sin(theta)

    // Intersection with header cylinder: solve for z on header surface
    // Header axis is along Z, so header surface is x² + y² = Rh²
    // Branch is inclined at branchAngle from horizontal
    // Local branch coordinate: along-branch axis = (sin(a), 0, cos(a))
    // Cross-section at theta: local (bx, by)
    // Global position on branch = t*(sin(a),0,cos(a)) + bx*(cos(a),0,-sin(a)) + by*(0,1,0)
    // Set global_x² + global_y² = Rh² → solve for t
    const cosA = Math.cos(angleRad)
    const sinA = Math.sin(angleRad)

    // global coords: gx = t*sinA + bx*cosA, gy = by, gz = t*cosA - bx*sinA
    // gx² + gy² = Rh² → (t*sinA + bx*cosA)² + by² = Rh²
    const A = sinA * sinA
    const B = 2 * sinA * bx * cosA
    const C = bx * cosA * bx * cosA + by * by - Rh * Rh

    const disc = B * B - 4 * A * C
    let saddleH = 0
    if (disc >= 0 && A > 1e-9) {
      const t = (-B + Math.sqrt(disc)) / (2 * A)
      // gz is the along-axis position on the branch at the intersection
      saddleH = t * cosA - bx * sinA
    }

    const y = Math.max(0, -saddleH + Rb / Math.tan(angleRad))  // height profile
    outline.push({ x, y })
  }

  // Bottom edge
  const bottom: Point2D[] = []
  for (let i = STEPS; i >= 0; i--) {
    bottom.push({ x: (i / STEPS) * Math.PI * branchDiameter, y: 0 })
  }

  const allPts = [...outline, ...bottom]

  let minY = Infinity, maxY = -Infinity
  for (const p of allPts) { if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y }

  return {
    outline: allPts,
    foldLines: [],
    seamLine: [{ x: 0, y: 0 }, { x: 0, y: outline[0].y }],
    boundingBox: { width: Math.PI * branchDiameter, height: maxY - minY },
  }
}

export function branchWireframe(p: BranchParams): WireframeModel {
  const { headerDiameter, branchDiameter, branchAngle } = p
  const Rh = headerDiameter / 2
  const Rb = branchDiameter / 2
  const angleRad = (branchAngle * Math.PI) / 180
  const STEPS = 48
  const edges: [Point3D, Point3D][] = []

  // Header cylinder (partial, -Rh…+Rh along Z, centred)
  const headerLen = headerDiameter * 1.5
  for (let i = 0; i < STEPS; i++) {
    const a0 = (i / STEPS) * TAU, a1 = ((i + 1) / STEPS) * TAU
    edges.push([
      { x: Rh * Math.cos(a0), y: Rh * Math.sin(a0), z: -headerLen / 2 },
      { x: Rh * Math.cos(a1), y: Rh * Math.sin(a1), z: -headerLen / 2 },
    ])
    edges.push([
      { x: Rh * Math.cos(a0), y: Rh * Math.sin(a0), z: headerLen / 2 },
      { x: Rh * Math.cos(a1), y: Rh * Math.sin(a1), z: headerLen / 2 },
    ])
  }
  // Header length lines
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU
    edges.push([
      { x: Rh * Math.cos(a), y: Rh * Math.sin(a), z: -headerLen / 2 },
      { x: Rh * Math.cos(a), y: Rh * Math.sin(a), z: headerLen / 2 },
    ])
  }

  // Branch cylinder (along angled axis)
  const branchLen = branchDiameter * 2
  const sinA = Math.sin(angleRad), cosA = Math.cos(angleRad)
  for (let i = 0; i < STEPS; i++) {
    const phi0 = (i / STEPS) * TAU, phi1 = ((i + 1) / STEPS) * TAU
    // Two rings: at z=0 (header surface approx) and at top of branch
    for (const t of [0, branchLen]) {
      const cx = t * sinA, cz = t * cosA
      const ax0 = cosA * Math.cos(phi0), ay0 = Math.sin(phi0), az0 = -sinA * Math.cos(phi0)
      const ax1 = cosA * Math.cos(phi1), ay1 = Math.sin(phi1), az1 = -sinA * Math.cos(phi1)
      edges.push([
        { x: cx + Rb * ax0, y: Rb * ay0, z: cz + Rb * az0 },
        { x: cx + Rb * ax1, y: Rb * ay1, z: cz + Rb * az1 },
      ])
    }
  }

  return { edges }
}
