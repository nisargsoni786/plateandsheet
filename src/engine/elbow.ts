import type { ElbowParams, FlatPattern, WireframeModel, Point2D, Point3D } from '../types/shapes'

const TAU = Math.PI * 2

export function elbowFlatPattern(p: ElbowParams): FlatPattern {
  const { diameter, segments, angle } = p
  const R = diameter / 2
  const segAngle = (angle / segments) * (Math.PI / 180)
  const CIRC_STEPS = 120
  const outline: Point2D[] = []

  // Each segment unrolls as a rectangle with sinusoidally varying height
  // The cut profile between adjacent segments forms an ellipse
  const maxH = R * Math.tan(segAngle / 2)

  let xOffset = 0
  for (let s = 0; s < segments; s++) {
    const segWidth = Math.PI * diameter / CIRC_STEPS
    for (let i = 0; i <= CIRC_STEPS; i++) {
      const theta = (i / CIRC_STEPS) * TAU
      const topCut = maxH * Math.cos(theta)
      const _bottomCut = -maxH * Math.cos(theta)
      const midH = R * 2 // segment mid height (simplified)
      outline.push({ x: xOffset + i * segWidth, y: midH + topCut })
    }
    xOffset += Math.PI * diameter
  }

  return {
    outline,
    foldLines: [],
    seamLine: null,
    boundingBox: { width: xOffset, height: R * 2 + maxH * 2 },
  }
}

export function elbowWireframe(p: ElbowParams): WireframeModel {
  const { diameter, bendRadius, angle, segments } = p
  const R = diameter / 2
  const totalAngleRad = (angle * Math.PI) / 180
  const segAngle = totalAngleRad / segments
  const CIRC = 24
  const edges: [Point3D, Point3D][] = []

  // Generate each segment as a torus slice
  for (let s = 0; s <= segments; s++) {
    const theta = s * segAngle
    // Center of this cross-section on the bend centerline
    const cx = bendRadius * Math.sin(theta)
    const cz = bendRadius * (1 - Math.cos(theta))
    // Local axes for the cross-section circle
    const _tx = Math.cos(theta)  // tangent x
    const _tz = Math.sin(theta)  // tangent z

    // Circle in the plane perpendicular to tangent
    const prevRing: Point3D[] = []
    const ring: Point3D[] = []
    for (let i = 0; i < CIRC; i++) {
      const phi = (i / CIRC) * TAU
      // Perpendicular plane: normal = tangent, use two perpendicular axes
      const nx = -Math.sin(theta) * Math.cos(phi)
      const ny = Math.sin(phi)
      const nz = Math.cos(theta) * Math.cos(phi)
      ring.push({ x: cx + R * nx, y: R * ny, z: cz + R * nz })
    }

    // Draw this ring
    for (let i = 0; i < CIRC; i++) {
      edges.push([ring[i], ring[(i + 1) % CIRC]])
    }

    // Connect to previous ring
    if (s > 0) {
      const prevTheta = (s - 1) * segAngle
      const prevCx = bendRadius * Math.sin(prevTheta)
      const prevCz = bendRadius * (1 - Math.cos(prevTheta))
      for (let i = 0; i < CIRC; i += 4) {
        const phi = (i / CIRC) * TAU
        const nx = -Math.sin(prevTheta) * Math.cos(phi)
        const ny = Math.sin(phi)
        const nz = Math.cos(prevTheta) * Math.cos(phi)
        const prevPt: Point3D = { x: prevCx + R * nx, y: R * ny, z: prevCz + R * nz }
        const nx2 = -Math.sin(theta) * Math.cos(phi)
        const nz2 = Math.cos(theta) * Math.cos(phi)
        const currPt: Point3D = { x: cx + R * nx2, y: R * ny, z: cz + R * nz2 }
        edges.push([prevPt, currPt])
      }
    }
  }

  return { edges }
}
