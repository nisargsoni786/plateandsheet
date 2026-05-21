/**
 * Segmented Oval Elbow.
 * Each segment is an oval cylinder with oblique cut at top and bottom.
 * Similar to round segmented elbow but with oval cross-section.
 */

import type { FlatPattern, WireframeModel, Point2D, Point3D, OvalElbowParams } from '../types/shapes'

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
 * Sample oval perimeter arc lengths (cumulative) for N evenly-spaced points.
 */
function sampleOvalAngles(ovalWidth: number, ovalDepth: number, N: number): number[] {
  const R = ovalDepth / 2
  const straightLen = ovalWidth - ovalDepth
  const perimeter = Math.PI * ovalDepth + 2 * straightLen
  const step = perimeter / N

  const angles: number[] = []
  for (let i = 0; i < N; i++) {
    angles.push(i * step)
  }
  return angles
}

/**
 * Convert oval perimeter position s (arc length from seam) to angle a in [0, 2π].
 * Returns the angle that, when used with cos(a), gives the miter height variation.
 * For an oval: the circumferential angle varies from 0 at seam to 2π after full perimeter.
 */
function ovalPerimeterAngle(s: number, perimeter: number): number {
  return (s / perimeter) * TAU
}

// ── Flat Pattern ──────────────────────────────────────────────────────────────

export function ovalElbowFlatPattern(p: OvalElbowParams): FlatPattern {
  if (p.ovalWidth <= 0 || p.ovalDepth <= 0 || p.bendAngle <= 0 || p.segments <= 0) return empty()

  const R = p.ovalDepth / 2
  const straightLen = p.ovalWidth - p.ovalDepth
  const perimeter = Math.PI * p.ovalDepth + 2 * straightLen

  // Each segment subtends bendAngle / segments of the total bend
  const segAngle = (p.bendAngle / p.segments) * (Math.PI / 180)  // per segment in radians
  // Miter angle at each joint = segAngle / 2
  const miterAngle = segAngle / 2

  // Average height of each segment (from bend radius and segment angle)
  const centerlineRadius = p.bendRadius
  const avgHeight = centerlineRadius * segAngle  // arc length per segment at centerline

  // Height variation at each perimeter point due to miter:
  // h(s) = avgHeight + (ovalWidth/2) * tan(miterAngle) * cos(2πs/perimeter)
  // (approximation: the oval's effective radius for the miter plane)

  const N = 72  // perimeter divisions
  const allPts: Point2D[] = []
  const foldLines: [Point2D, Point2D][] = []

  let cursorX = 0

  for (let seg = 0; seg < p.segments; seg++) {
    // Top and bottom miter cuts: each segment has two angled ends
    // For end pieces (first and last), one end is straight (no miter)
    const hasBottomMiter = seg > 0
    const hasTopMiter = seg < p.segments - 1

    // Bottom cut heights: shape due to miter
    const hBottom: number[] = Array.from({ length: N + 1 }, (_, i) => {
      const s = (i / N) * perimeter
      const a = ovalPerimeterAngle(s, perimeter)
      if (hasBottomMiter) {
        return (p.ovalWidth / 2) * Math.tan(miterAngle) * Math.cos(a + Math.PI)
      }
      return 0
    })

    // Top cut heights
    const hTop: number[] = Array.from({ length: N + 1 }, (_, i) => {
      const s = (i / N) * perimeter
      const a = ovalPerimeterAngle(s, perimeter)
      if (hasTopMiter) {
        return avgHeight + (p.ovalWidth / 2) * Math.tan(miterAngle) * Math.cos(a)
      }
      return avgHeight
    })

    const segPts: Point2D[] = []

    // Bottom edge of this segment (varies due to miter)
    for (let i = 0; i <= N; i++) {
      const x = cursorX + (i / N) * perimeter
      segPts.push({ x, y: hBottom[i] })
    }

    // Right seam edge (top of rightmost point)
    segPts.push({ x: cursorX + perimeter, y: hTop[N] })

    // Top edge (reversed)
    for (let i = N; i >= 0; i--) {
      const x = cursorX + (i / N) * perimeter
      segPts.push({ x, y: hTop[i] })
    }

    // Left seam edge
    segPts.push({ x: cursorX, y: hBottom[0] })

    allPts.push(...segPts)

    if (seg > 0) {
      foldLines.push([
        { x: cursorX, y: hBottom[0] },
        { x: cursorX, y: hTop[0] },
      ])
    }

    cursorX += perimeter + 10  // gap between segments
  }

  return {
    outline: allPts,
    foldLines,
    seamLine: [allPts[0], allPts[allPts.length - 1]],
    boundingBox: bbOf(allPts),
  }
}

// ── Wireframe ─────────────────────────────────────────────────────────────────

/**
 * Sample N oval points at angle theta along the bend.
 */
function ovalCrossSectionAt(
  ovalWidth: number, ovalDepth: number,
  bendRadius: number,
  bendAngleSoFar: number,  // radians, rotation of the cross-section along the bend arc
  N: number,
): Point3D[] {
  const R = ovalDepth / 2
  const straightLen = ovalWidth - ovalDepth
  const cx1 = straightLen / 2
  const cx2 = -straightLen / 2

  const pts2D: Point2D[] = []
  const rightSemiLen = Math.PI * R
  const step = (Math.PI * ovalDepth + 2 * straightLen) / N

  for (let i = 0; i < N; i++) {
    let rem = i * step

    if (rem < rightSemiLen) {
      const a = -Math.PI / 2 + (rem / rightSemiLen) * Math.PI
      pts2D.push({ x: cx1 + R * Math.cos(a), y: R * Math.sin(a) })
      continue
    }
    rem -= rightSemiLen
    if (rem < straightLen) {
      pts2D.push({ x: cx1 - rem, y: R })
      continue
    }
    rem -= straightLen
    if (rem < rightSemiLen) {
      const a = Math.PI / 2 + (rem / rightSemiLen) * Math.PI
      pts2D.push({ x: cx2 + R * Math.cos(a), y: R * Math.sin(a) })
      continue
    }
    rem -= rightSemiLen
    pts2D.push({ x: cx2 + rem, y: -R })
  }

  // The bend arc center is at (bendRadius, 0, 0) from the start cross-section
  // Cross-section center moves along bend arc in XZ plane
  const arcCx = bendRadius * Math.cos(bendAngleSoFar - Math.PI / 2)
  const arcCz = bendRadius * Math.sin(bendAngleSoFar - Math.PI / 2) + bendRadius

  // Cross-section is perpendicular to the bend tangent
  // Tangent direction: (sin(bendAngleSoFar), 0, cos(bendAngleSoFar))
  // Normal to tangent in XZ plane: (cos(bendAngleSoFar), 0, -sin(bendAngleSoFar))
  const _tx = Math.sin(bendAngleSoFar)
  const _tz = Math.cos(bendAngleSoFar)
  const nx = Math.cos(bendAngleSoFar)
  const nz = -Math.sin(bendAngleSoFar)

  return pts2D.map(pt => ({
    x: arcCx + pt.x * nx,
    y: pt.y,
    z: arcCz + pt.x * nz,
  }))
}

export function ovalElbowWireframe(p: OvalElbowParams): WireframeModel {
  if (p.ovalWidth <= 0 || p.ovalDepth <= 0 || p.segments <= 0) return { edges: [] }

  const totalAngle = (p.bendAngle * Math.PI) / 180
  const segAngle = totalAngle / p.segments
  const N = 24
  const edges: [Point3D, Point3D][] = []

  for (let seg = 0; seg <= p.segments; seg++) {
    const angle = seg * segAngle
    const ring = ovalCrossSectionAt(p.ovalWidth, p.ovalDepth, p.bendRadius, angle, N)

    for (let i = 0; i < N; i++) {
      edges.push([ring[i], ring[(i + 1) % N]])
    }

    if (seg < p.segments) {
      const nextRing = ovalCrossSectionAt(p.ovalWidth, p.ovalDepth, p.bendRadius, angle + segAngle, N)
      for (let i = 0; i < N; i += Math.floor(N / 4)) {
        edges.push([ring[i], nextRing[i]])
      }
    }
  }

  return { edges }
}
