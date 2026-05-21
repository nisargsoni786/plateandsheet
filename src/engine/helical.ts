import type { FlatPattern, WireframeModel, Point2D, Point3D, TaperedHelicalParams } from '../types/shapes'

export interface HelicalParams {
  shapeType: 'helical'
  diameter: number        // tube/pipe diameter (mm)
  pitchDiameter: number   // helix center-to-center diameter (mm)
  turns: number           // number of full turns
  thickness: number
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

/**
 * Flat pattern of a helical strip.
 * The unrolled form is a parallelogram. The strip wraps around the helix once per turn.
 *
 * Strip width W = π * diameter (circumference of the cross-section tube)
 * Helix advance per turn (pitch) = diameter (tight wind, tube diameter = pitch)
 * Path length per turn = sqrt((π * pitchDiameter)² + diameter²)
 * Total height H = turns * pathPerTurn
 *
 * Shear angle = atan(diameter / (π * pitchDiameter))
 * Parallelogram outline: (0,0), (W,0), (W+shearX, H), (shearX, H)
 */
export function helicalFlatPattern(p: HelicalParams): FlatPattern {
  if (p.diameter <= 0 || p.pitchDiameter <= 0 || p.turns <= 0) {
    return { outline: [], foldLines: [], seamLine: null, boundingBox: { width: 0, height: 0 } }
  }

  const W = Math.PI * p.diameter                             // strip width
  const circumference = Math.PI * p.pitchDiameter            // helix path circumference per turn
  const pitch = p.diameter                                    // advance per turn (tight wind)
  const pathPerTurn = Math.sqrt(circumference * circumference + pitch * pitch)
  const H = p.turns * pathPerTurn                            // total strip height (along helix)

  // Horizontal shear of the top edge relative to bottom
  const shearAngle = Math.atan2(pitch, circumference)
  const shearX = H * Math.sin(shearAngle)

  // Parallelogram outline
  const outline: Point2D[] = [
    { x: 0, y: 0 },
    { x: W, y: 0 },
    { x: W + shearX, y: H },
    { x: shearX, y: H },
  ]

  return {
    outline,
    foldLines: [],
    seamLine: [{ x: 0, y: 0 }, { x: shearX, y: H }],
    boundingBox: boundingBox(outline),
  }
}

/**
 * Wireframe: show the helix as a 3D spiral path.
 */
export function helicalWireframe(p: HelicalParams): WireframeModel {
  if (p.diameter <= 0 || p.pitchDiameter <= 0 || p.turns <= 0) return { edges: [] }

  const R = p.pitchDiameter / 2
  const totalHeight = p.diameter * p.turns   // height of spiral (pitch = diameter)
  const nPts = Math.round(72 * p.turns)

  const pts = Array.from({ length: nPts + 1 }, (_, i) => {
    const t = i / nPts
    const angle = 2 * Math.PI * p.turns * t
    return {
      x: R * Math.cos(angle),
      y: R * Math.sin(angle),
      z: totalHeight * t,
    }
  })

  const edges: [typeof pts[0], typeof pts[0]][] = []
  for (let i = 0; i < nPts; i++) {
    edges.push([pts[i], pts[i + 1]])
  }

  return { edges }
}

// ── Tapered Helical Strip ─────────────────────────────────────────────────────

/**
 * Tapered Helical Strip (auger blade).
 * Flat pattern: annular sector (ring/washer).
 * When coiled, it forms a helical flight.
 *
 * For one turn (2π), the annular ring has:
 *   inner radius Ri = innerDiameter/2
 *   outer radius Ro = outerDiameter/2
 * The seam is a radial cut line.
 *
 * For multiple turns, lay multiple rings side by side.
 */
export function taperedHelicalFlatPattern(p: TaperedHelicalParams): FlatPattern {
  if (p.innerDiameter <= 0 || p.outerDiameter <= p.innerDiameter || p.turns <= 0) {
    return { outline: [], foldLines: [], seamLine: null, boundingBox: { width: 0, height: 0 } }
  }

  const Ri = p.innerDiameter / 2
  const Ro = p.outerDiameter / 2
  const STEPS = 180
  const outline: Point2D[] = []

  // For each turn, place an annular sector.
  // For a full turn, we use a full 2π annulus with a radial seam.
  // Multiple turns: offset each ring horizontally.
  const ringWidth = Ro * 2 + 10  // diameter + gap

  for (let t = 0; t < Math.round(p.turns); t++) {
    const cx = t * ringWidth + Ro

    // Outer arc: 0 → 2π
    for (let i = 0; i <= STEPS; i++) {
      const a = (i / STEPS) * Math.PI * 2
      outline.push({ x: cx + Ro * Math.cos(a), y: Ro * Math.sin(a) })
    }
    // Seam line: outer to inner
    outline.push({ x: cx + Ri, y: 0 })

    // Inner arc: 2π → 0 (reversed)
    for (let i = STEPS; i >= 0; i--) {
      const a = (i / STEPS) * Math.PI * 2
      outline.push({ x: cx + Ri * Math.cos(a), y: Ri * Math.sin(a) })
    }
    // Seam line back: inner to outer
    outline.push({ x: cx + Ro, y: 0 })
  }

  const seamLine: [Point2D, Point2D] = [
    { x: Ri, y: 0 },
    { x: Ro, y: 0 },
  ]

  return {
    outline,
    foldLines: [],
    seamLine,
    boundingBox: boundingBox(outline),
  }
}

/**
 * Wireframe: show the coiled helix with inner and outer paths.
 */
export function taperedHelicalWireframe(p: TaperedHelicalParams): WireframeModel {
  if (p.innerDiameter <= 0 || p.outerDiameter <= p.innerDiameter || p.turns <= 0) {
    return { edges: [] }
  }

  const Ri = p.innerDiameter / 2
  const Ro = p.outerDiameter / 2
  const totalHeight = p.pitch * p.turns
  const nPts = Math.round(72 * p.turns)

  const innerPts: Point3D[] = Array.from({ length: nPts + 1 }, (_, i) => {
    const t = i / nPts
    const angle = 2 * Math.PI * p.turns * t
    return { x: Ri * Math.cos(angle), y: Ri * Math.sin(angle), z: totalHeight * t }
  })

  const outerPts: Point3D[] = Array.from({ length: nPts + 1 }, (_, i) => {
    const t = i / nPts
    const angle = 2 * Math.PI * p.turns * t
    return { x: Ro * Math.cos(angle), y: Ro * Math.sin(angle), z: totalHeight * t }
  })

  const edges: [Point3D, Point3D][] = []
  for (let i = 0; i < nPts; i++) {
    edges.push([innerPts[i], innerPts[i + 1]])
    edges.push([outerPts[i], outerPts[i + 1]])
    // Radial connectors every 9 pts
    if (i % 9 === 0) edges.push([innerPts[i], outerPts[i]])
  }

  return { edges }
}
