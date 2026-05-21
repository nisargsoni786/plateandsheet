import type { TransitionParams, FlatPattern, WireframeModel, Point2D, Point3D } from '../types/shapes'

export function transitionFlatPattern(p: TransitionParams): FlatPattern {
  // Rectangular-to-rectangular transition: triangulation method
  const { bottomWidth: bw, bottomDepth: bd, topWidth: tw, topDepth: td, height, offset } = p

  // 8 corners: 4 bottom, 4 top
  const hbw = bw / 2, hbd = bd / 2, htw = tw / 2, htd = td / 2

  const bottom: Point3D[] = [
    { x: -hbw, y: -hbd, z: 0 }, { x: hbw, y: -hbd, z: 0 },
    { x: hbw, y: hbd, z: 0 },  { x: -hbw, y: hbd, z: 0 },
  ]
  const top: Point3D[] = [
    { x: -htw + offset, y: -htd, z: height }, { x: htw + offset, y: -htd, z: height },
    { x: htw + offset, y: htd, z: height },   { x: -htw + offset, y: htd, z: height },
  ]

  // Unroll each triangulated face. Simplified: place as rectangles side by side
  const outline: Point2D[] = []
  let x = 0
  for (let i = 0; i < 4; i++) {
    const b0 = bottom[i], b1 = bottom[(i + 1) % 4]
    const t0 = top[i], t1 = top[(i + 1) % 4]
    const w = Math.sqrt((b1.x - b0.x) ** 2 + (b1.y - b0.y) ** 2)
    const h0 = Math.sqrt((t0.x - b0.x) ** 2 + (t0.y - b0.y) ** 2 + height ** 2)
    const h1 = Math.sqrt((t1.x - b1.x) ** 2 + (t1.y - b1.y) ** 2 + height ** 2)
    outline.push({ x, y: 0 }, { x: x + w, y: 0 }, { x: x + w, y: h1 }, { x, y: h0 })
    x += w + 10
  }

  return {
    outline,
    foldLines: [],
    seamLine: null,
    boundingBox: { width: x, height: height * 1.5 },
  }
}

export function transitionWireframe(p: TransitionParams): WireframeModel {
  const { bottomWidth: bw, bottomDepth: bd, topWidth: tw, topDepth: td, height, offset } = p
  const hbw = bw / 2, hbd = bd / 2, htw = tw / 2, htd = td / 2
  const edges: [Point3D, Point3D][] = []

  const bottom: Point3D[] = [
    { x: -hbw, y: -hbd, z: 0 }, { x: hbw, y: -hbd, z: 0 },
    { x: hbw, y: hbd, z: 0 },  { x: -hbw, y: hbd, z: 0 },
  ]
  const top: Point3D[] = [
    { x: -htw + offset, y: -htd, z: height }, { x: htw + offset, y: -htd, z: height },
    { x: htw + offset, y: htd, z: height },   { x: -htw + offset, y: htd, z: height },
  ]

  // Bottom rectangle
  for (let i = 0; i < 4; i++) edges.push([bottom[i], bottom[(i + 1) % 4]])
  // Top rectangle
  for (let i = 0; i < 4; i++) edges.push([top[i], top[(i + 1) % 4]])
  // Corner lines
  for (let i = 0; i < 4; i++) edges.push([bottom[i], top[i]])

  return { edges }
}
