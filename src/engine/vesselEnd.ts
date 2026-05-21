/**
 * Vessel End Caps
 * - Flat end cap (disc) — trivial
 * - Dished / torispherical end cap — approximate development via radial lines
 * - Hemispherical — cannot be truly flattened (gore-based approximation)
 * - Torispherical End (new) — triangulation development
 * - Semi-Elliptical End (new) — triangulation development
 */

import type { FlatPattern, WireframeModel, Point2D, Point3D, TorisphericalEndParams, SemiEllipticalEndParams } from '../types/shapes'

const TAU = Math.PI * 2

// ── shared params interface ───────────────────────────────────────────────────

export interface VesselEndParams {
  diameter: number
  crownRadius: number     // for dished; = diameter/2 for hemi
  knuckleRadius: number   // for dished/tori; 0 for flat/hemi
  style: 'flat' | 'dished' | 'hemispherical'
  thickness: number
  gores: number           // for hemi / dished gore development
}

// ── flat end cap ──────────────────────────────────────────────────────────────

export function flatEndFlatPattern(diameter: number): FlatPattern {
  const R = diameter / 2
  const STEPS = 180
  const outline: Point2D[] = []
  for (let i = 0; i <= STEPS; i++) {
    const a = (i / STEPS) * TAU
    outline.push({ x: R * Math.cos(a), y: R * Math.sin(a) })
  }
  return {
    outline,
    foldLines: [],
    seamLine: null,
    boundingBox: { width: diameter, height: diameter },
  }
}

// ── dished end cap (torispherical) — gore development ────────────────────────

export function vesselEndFlatPattern(p: VesselEndParams): FlatPattern {
  if (p.style === 'flat') return flatEndFlatPattern(p.diameter)

  const R = p.diameter / 2
  const { gores, crownRadius } = p
  const STEPS = 60

  // Each gore is a curved strip. For each meridian angle φ from 0…π/2,
  // we compute the developed arc length s(φ) and the developed radius ρ(φ).
  // For a sphere: s(φ) = crownRadius * φ, ρ(φ) = crownRadius * sin(φ)
  // We develop one gore as a banana shape.

  const goreAngle = TAU / gores
  const outline: Point2D[] = []

  // Left edge of one gore (meridian)
  const leftEdge: Point2D[] = []
  const rightEdge: Point2D[] = []

  for (let i = 0; i <= STEPS; i++) {
    const phi = (i / STEPS) * (Math.PI / 2)    // meridian angle 0 → 90°
    const s = crownRadius * phi                  // arc length along meridian
    const halfWidth = crownRadius * Math.sin(phi) * (goreAngle / 2)

    leftEdge.push({ x: -halfWidth, y: s })
    rightEdge.push({ x: halfWidth, y: s })
  }

  // Combine: left edge top→bottom, then right edge bottom→top
  outline.push(...leftEdge)
  outline.push(...[...rightEdge].reverse())

  // Offset all gores side by side with small gap
  const goreWidth = crownRadius * (goreAngle / 2) * 2 + 5
  const allPts: Point2D[] = []
  for (let g = 0; g < gores; g++) {
    for (const pt of outline) {
      allPts.push({ x: pt.x + g * goreWidth, y: pt.y })
    }
  }

  return {
    outline: allPts,
    foldLines: [],
    seamLine: null,
    boundingBox: { width: goreWidth * gores, height: crownRadius * Math.PI / 2 },
  }
}

export function vesselEndWireframe(p: VesselEndParams): WireframeModel {
  const R = p.diameter / 2
  const edges: [Point3D, Point3D][] = []
  const CIRC = 36, MERID = 12

  if (p.style === 'flat') {
    for (let i = 0; i < CIRC; i++) {
      const a0 = (i / CIRC) * TAU, a1 = ((i + 1) / CIRC) * TAU
      edges.push([{ x: R * Math.cos(a0), y: R * Math.sin(a0), z: 0 }, { x: R * Math.cos(a1), y: R * Math.sin(a1), z: 0 }])
    }
    return { edges }
  }

  const cr = p.style === 'hemispherical' ? R : p.crownRadius

  // Meridian lines
  for (let i = 0; i < CIRC; i += CIRC / 8) {
    const a = (i / CIRC) * TAU
    const pts: Point3D[] = []
    for (let j = 0; j <= MERID; j++) {
      const phi = (j / MERID) * (Math.PI / 2)
      pts.push({ x: cr * Math.sin(phi) * Math.cos(a), y: cr * Math.sin(phi) * Math.sin(a), z: cr * (1 - Math.cos(phi)) })
    }
    for (let j = 0; j < pts.length - 1; j++) edges.push([pts[j], pts[j + 1]])
  }

  // Latitude circles
  for (let j = 1; j <= 4; j++) {
    const phi = (j / 4) * (Math.PI / 2)
    const r2 = cr * Math.sin(phi)
    const z2 = cr * (1 - Math.cos(phi))
    for (let i = 0; i < CIRC; i++) {
      const a0 = (i / CIRC) * TAU, a1 = ((i + 1) / CIRC) * TAU
      edges.push([{ x: r2 * Math.cos(a0), y: r2 * Math.sin(a0), z: z2 }, { x: r2 * Math.cos(a1), y: r2 * Math.sin(a1), z: z2 }])
    }
  }

  // Base cylinder stub
  for (let i = 0; i < CIRC; i++) {
    const a0 = (i / CIRC) * TAU, a1 = ((i + 1) / CIRC) * TAU
    edges.push([{ x: R * Math.cos(a0), y: R * Math.sin(a0), z: -R * 0.3 }, { x: R * Math.cos(a1), y: R * Math.sin(a1), z: -R * 0.3 }])
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU
    edges.push([{ x: R * Math.cos(a), y: R * Math.sin(a), z: -R * 0.3 }, { x: R * Math.cos(a), y: R * Math.sin(a), z: 0 }])
  }

  return { edges }
}

// ── Helpers shared by new end caps ───────────────────────────────────────────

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

/**
 * Meridian-revolution triangulation development.
 * meridian3D: array of N 3D points along one meridian at angle 0.
 * The surface is revolved `revSteps` times to form a full revolution.
 * We triangulate each quad and lay it flat using trilateration.
 */
function meridianRevolutionDevelopment(
  meridian3D: Point3D[],
  revSteps: number,
): FlatPattern {
  const M = meridian3D.length  // number of meridian points
  if (M < 2 || revSteps < 2) {
    return { outline: [], foldLines: [], seamLine: null, boundingBox: { width: 0, height: 0 } }
  }

  // Build 2D grid: flatGrid[rev][mer]
  // We develop by laying out one "strip" per revolution step
  // Start: flatGrid[0] are the first meridian points placed at x=0
  const flatGrid: Point2D[][] = Array.from({ length: revSteps + 1 }, () =>
    new Array(M).fill(null).map(() => ({ x: 0, y: 0 })),
  )

  // Place first meridian along y-axis (arc length)
  let arcLen = 0
  flatGrid[0][0] = { x: 0, y: 0 }
  for (let m = 1; m < M; m++) {
    arcLen += dist3D(meridian3D[m - 1], meridian3D[m])
    flatGrid[0][m] = { x: 0, y: arcLen }
  }

  // Develop each circumferential step
  for (let r = 0; r < revSteps; r++) {
    const angle0 = (r / revSteps) * TAU
    const angle1 = ((r + 1) / revSteps) * TAU

    // Build 3D points for both meridians
    const mer0: Point3D[] = meridian3D.map(p => ({
      x: p.x * Math.cos(angle0) - p.y * Math.sin(angle0),
      y: p.x * Math.sin(angle0) + p.y * Math.cos(angle0),
      z: p.z,
    }))
    const mer1: Point3D[] = meridian3D.map(p => ({
      x: p.x * Math.cos(angle1) - p.y * Math.sin(angle1),
      y: p.x * Math.sin(angle1) + p.y * Math.cos(angle1),
      z: p.z,
    }))

    // Place flatGrid[r+1][0] using flatGrid[r][0] and flatGrid[r][1] as anchors
    const d00_01 = dist3D(mer0[0], mer1[0])
    const d10_01 = dist3D(mer0[1], mer1[0])
    flatGrid[r + 1][0] = trilaterate(flatGrid[r][0], flatGrid[r][1], d00_01, d10_01, -1)

    for (let m = 0; m < M - 1; m++) {
      const dA = dist3D(mer0[m + 1], mer1[m + 1])
      const dB = dist3D(mer0[m], mer1[m + 1])
      // Place next right column point
      flatGrid[r + 1][m + 1] = trilaterate(flatGrid[r + 1][m], flatGrid[r][m], dA, dB, 1)
    }
  }

  // Build outline: seam at r=0, go along bottom, right (last rev), top, left back
  // We just use the outer boundary of the development
  // Row 0 = r=0 meridian (left seam), Row revSteps = r=revSteps meridian (right seam)
  // For a full revolution these two coincide — just output them as the outline
  // Collect bottom (m=0) across all r, then top (m=M-1) reversed
  const bottom: Point2D[] = Array.from({ length: revSteps + 1 }, (_, r) => flatGrid[r][0])
  const top: Point2D[] = Array.from({ length: revSteps + 1 }, (_, r) => flatGrid[r][M - 1])

  const outline: Point2D[] = [...bottom, ...[...top].reverse()]

  return {
    outline,
    foldLines: [],
    seamLine: [flatGrid[0][0], flatGrid[0][M - 1]],
    boundingBox: bbOf(outline),
  }
}

// ── Torispherical End Cap ─────────────────────────────────────────────────────

/**
 * Torispherical head: spherical crown + knuckle arc + flat flange edge.
 * Crown radius Rc = diameter (standard torispherical).
 * Meridian: from pole, first spherical crown arc (angle αmax), then knuckle arc.
 */
export function torisphericalEndFlatPattern(p: TorisphericalEndParams): FlatPattern {
  const R = p.diameter / 2
  const rk = Math.min(p.knuckleRadius, R * 0.4)
  // Crown radius = diameter for standard torispherical
  const Rc = p.diameter

  // Angle subtended by crown sphere at shell: sin(α) = (R - rk) / (Rc - rk)
  const sinAlpha = Math.max(-1, Math.min(1, (R - rk) / (Rc - rk)))
  const alphaMax = Math.asin(sinAlpha)

  const MERID = 16

  // Build meridian in 2D profile (r, z): r = radial distance from axis, z = height
  const meridianProfile: { r: number; z: number }[] = []

  // Crown arc: from pole (r=0, z=0) to angle alphaMax
  for (let i = 0; i <= MERID; i++) {
    const alpha = (i / MERID) * alphaMax
    meridianProfile.push({
      r: Rc * Math.sin(alpha),
      z: Rc * (1 - Math.cos(alpha)),
    })
  }

  // Knuckle arc: from alphaMax to angle where tangent is vertical (90°)
  // Knuckle center: at (R - rk, zCrown)
  const zCrown = Rc * (1 - Math.cos(alphaMax))
  const rCrown = Rc * Math.sin(alphaMax)
  const knuckleCenterR = R - rk
  const knuckleCenterZ = zCrown + Math.sqrt(Math.max(0, rk * rk - (rCrown - knuckleCenterR) ** 2))

  // Angle on knuckle from start (tangent to crown) to end (tangent to cylinder)
  const betaStart = Math.atan2(rCrown - knuckleCenterR, zCrown - knuckleCenterZ)
  const betaEnd = Math.PI / 2  // tangent is vertical

  for (let i = 1; i <= MERID; i++) {
    const beta = betaStart + (i / MERID) * (betaEnd - betaStart)
    meridianProfile.push({
      r: knuckleCenterR + rk * Math.cos(beta),
      z: knuckleCenterZ + rk * Math.sin(beta),
    })
  }

  // Convert to 3D meridian at angle 0
  const meridian3D: Point3D[] = meridianProfile.map(pt => ({
    x: pt.r,
    y: 0,
    z: pt.z,
  }))

  return meridianRevolutionDevelopment(meridian3D, 32)
}

export function torisphericalEndWireframe(p: TorisphericalEndParams): WireframeModel {
  const R = p.diameter / 2
  const rk = Math.min(p.knuckleRadius, R * 0.4)
  const Rc = p.diameter

  const sinAlpha = Math.max(-1, Math.min(1, (R - rk) / (Rc - rk)))
  const alphaMax = Math.asin(sinAlpha)

  const CIRC = 32, MERID = 12
  const edges: [Point3D, Point3D][] = []

  // Build meridian profile
  const meridianPts: { r: number; z: number }[] = []
  for (let i = 0; i <= MERID; i++) {
    const alpha = (i / MERID) * alphaMax
    meridianPts.push({ r: Rc * Math.sin(alpha), z: Rc * (1 - Math.cos(alpha)) })
  }
  const zCrown = Rc * (1 - Math.cos(alphaMax))
  const rCrown = Rc * Math.sin(alphaMax)
  const knuckleCenterR = R - rk
  const knuckleCenterZ = zCrown + Math.sqrt(Math.max(0, rk * rk - (rCrown - knuckleCenterR) ** 2))
  const betaStart = Math.atan2(rCrown - knuckleCenterR, zCrown - knuckleCenterZ)
  for (let i = 1; i <= MERID; i++) {
    const beta = betaStart + (i / MERID) * (Math.PI / 2 - betaStart)
    meridianPts.push({
      r: knuckleCenterR + rk * Math.cos(beta),
      z: knuckleCenterZ + rk * Math.sin(beta),
    })
  }

  // Meridian lines (8 evenly spaced)
  for (let ci = 0; ci < 8; ci++) {
    const a = (ci / 8) * TAU
    const pts3D: Point3D[] = meridianPts.map(mp => ({
      x: mp.r * Math.cos(a), y: mp.r * Math.sin(a), z: mp.z,
    }))
    for (let m = 0; m < pts3D.length - 1; m++) edges.push([pts3D[m], pts3D[m + 1]])
  }

  // Latitude circles (4 levels)
  for (let li = 1; li <= 4; li++) {
    const idx = Math.floor((li / 4) * (meridianPts.length - 1))
    const mp = meridianPts[idx]
    for (let ci = 0; ci < CIRC; ci++) {
      const a0 = (ci / CIRC) * TAU, a1 = ((ci + 1) / CIRC) * TAU
      edges.push([
        { x: mp.r * Math.cos(a0), y: mp.r * Math.sin(a0), z: mp.z },
        { x: mp.r * Math.cos(a1), y: mp.r * Math.sin(a1), z: mp.z },
      ])
    }
  }

  // Cylinder stub
  for (let ci = 0; ci < CIRC; ci++) {
    const a0 = (ci / CIRC) * TAU, a1 = ((ci + 1) / CIRC) * TAU
    edges.push([
      { x: R * Math.cos(a0), y: R * Math.sin(a0), z: -R * 0.2 },
      { x: R * Math.cos(a1), y: R * Math.sin(a1), z: -R * 0.2 },
    ])
  }

  return { edges }
}

// ── Semi-Elliptical End Cap ───────────────────────────────────────────────────

export function semiEllipticalEndFlatPattern(p: SemiEllipticalEndParams): FlatPattern {
  const R = p.diameter / 2
  const H = p.depth  // semi-minor axis (height of ellipse half)

  const MERID = 16

  // Meridian of half-ellipse from pole to equator
  const meridian3D: Point3D[] = Array.from({ length: MERID + 1 }, (_, i) => {
    const t = (i / MERID) * (Math.PI / 2)  // parameter 0 → π/2
    return {
      x: R * Math.sin(t),
      y: 0,
      z: H * (1 - Math.cos(t)),
    }
  })

  return meridianRevolutionDevelopment(meridian3D, 32)
}

export function semiEllipticalEndWireframe(p: SemiEllipticalEndParams): WireframeModel {
  const R = p.diameter / 2
  const H = p.depth
  const CIRC = 32, MERID = 12
  const edges: [Point3D, Point3D][] = []

  // Meridian lines (8 evenly spaced)
  for (let ci = 0; ci < 8; ci++) {
    const a = (ci / 8) * TAU
    const pts: Point3D[] = Array.from({ length: MERID + 1 }, (_, i) => {
      const t = (i / MERID) * (Math.PI / 2)
      return {
        x: R * Math.sin(t) * Math.cos(a),
        y: R * Math.sin(t) * Math.sin(a),
        z: H * (1 - Math.cos(t)),
      }
    })
    for (let m = 0; m < pts.length - 1; m++) edges.push([pts[m], pts[m + 1]])
  }

  // Latitude circles (4 levels)
  for (let li = 1; li <= 4; li++) {
    const t = (li / 4) * (Math.PI / 2)
    const r2 = R * Math.sin(t)
    const z2 = H * (1 - Math.cos(t))
    for (let ci = 0; ci < CIRC; ci++) {
      const a0 = (ci / CIRC) * TAU, a1 = ((ci + 1) / CIRC) * TAU
      edges.push([
        { x: r2 * Math.cos(a0), y: r2 * Math.sin(a0), z: z2 },
        { x: r2 * Math.cos(a1), y: r2 * Math.sin(a1), z: z2 },
      ])
    }
  }

  // Cylinder stub
  for (let ci = 0; ci < CIRC; ci++) {
    const a0 = (ci / CIRC) * TAU, a1 = ((ci + 1) / CIRC) * TAU
    edges.push([
      { x: R * Math.cos(a0), y: R * Math.sin(a0), z: -R * 0.2 },
      { x: R * Math.cos(a1), y: R * Math.sin(a1), z: -R * 0.2 },
    ])
  }

  return { edges }
}
