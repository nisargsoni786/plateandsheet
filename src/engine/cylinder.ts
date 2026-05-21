import type { CylinderParams, FlatPattern, WireframeModel, Point2D, Point3D } from '../types/shapes'

const TAU = Math.PI * 2

export function cylinderFlatPattern(p: CylinderParams): FlatPattern {
  const { diameter, height, cutAngle } = p
  const R = diameter / 2
  const STEPS = 180
  const outline: Point2D[] = []

  const angleRad = (cutAngle * Math.PI) / 180

  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS
    const x = t * Math.PI * diameter // circumference position
    // For oblique cut: height varies around circumference as a sine wave
    const theta = t * TAU
    const y = height + R * Math.tan(angleRad) * Math.cos(theta)
    outline.push({ x, y })
  }

  // Close bottom
  for (let i = STEPS; i >= 0; i--) {
    outline.push({ x: (i / STEPS) * Math.PI * diameter, y: 0 })
  }

  const seamLine: [Point2D, Point2D] = [{ x: 0, y: 0 }, { x: 0, y: height }]

  return {
    outline,
    foldLines: [],
    seamLine,
    boundingBox: { width: Math.PI * diameter, height: height * 1.5 },
  }
}

export function cylinderWireframe(p: CylinderParams): WireframeModel {
  const { diameter, height, cutAngle } = p
  const R = diameter / 2
  const STEPS = 48
  const angleRad = (cutAngle * Math.PI) / 180
  const edges: [Point3D, Point3D][] = []

  // Bottom circle
  for (let i = 0; i < STEPS; i++) {
    const a0 = (i / STEPS) * TAU
    const a1 = ((i + 1) / STEPS) * TAU
    edges.push([
      { x: R * Math.cos(a0), y: R * Math.sin(a0), z: 0 },
      { x: R * Math.cos(a1), y: R * Math.sin(a1), z: 0 },
    ])
  }

  // Top (oblique) ellipse
  for (let i = 0; i < STEPS; i++) {
    const a0 = (i / STEPS) * TAU
    const a1 = ((i + 1) / STEPS) * TAU
    const z0 = height + R * Math.tan(angleRad) * Math.cos(a0)
    const z1 = height + R * Math.tan(angleRad) * Math.cos(a1)
    edges.push([
      { x: R * Math.cos(a0), y: R * Math.sin(a0), z: z0 },
      { x: R * Math.cos(a1), y: R * Math.sin(a1), z: z1 },
    ])
  }

  // Vertical lines
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU
    const z = height + R * Math.tan(angleRad) * Math.cos(a)
    edges.push([
      { x: R * Math.cos(a), y: R * Math.sin(a), z: 0 },
      { x: R * Math.cos(a), y: R * Math.sin(a), z: z },
    ])
  }

  return { edges }
}
