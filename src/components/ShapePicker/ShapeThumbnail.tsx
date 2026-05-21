/**
 * ShapeThumbnail
 * Renders a small Three.js wireframe preview of a shape onto a canvas.
 * Mounts its own renderer, renders one frame, then disposes.
 */
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { ShapeDefinition } from '../../types/shapes'
import { computeWireframe } from '../../engine'

interface Props {
  shape: ShapeDefinition
  size?: number
}

export default function ShapeThumbnail({ shape, size = 80 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setSize(size, size)
    renderer.setClearColor(0x000000, 0)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 10000)

    const model = computeWireframe(shape.defaultParams)

    if (model.edges.length === 0) {
      renderer.dispose()
      return
    }

    // Build geometry
    let cx = 0, cy = 0, cz = 0
    for (const [a, b] of model.edges) {
      cx += a.x + b.x; cy += a.y + b.y; cz += a.z + b.z
    }
    const n = model.edges.length * 2
    cx /= n; cy /= n; cz /= n

    const positions: number[] = []
    let maxR = 0
    for (const [a, b] of model.edges) {
      const ax = a.x - cx, ay = a.y - cy, az = a.z - cz
      const bx = b.x - cx, by = b.y - cy, bz = b.z - cz
      positions.push(ax, az, -ay, bx, bz, -by)
      maxR = Math.max(maxR, Math.sqrt(ax*ax+ay*ay+az*az), Math.sqrt(bx*bx+by*by+bz*bz))
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    const mat = new THREE.LineBasicMaterial({ color: 0x60a5fa })
    const lines = new THREE.LineSegments(geo, mat)
    scene.add(lines)

    // Isometric-ish camera
    const dist = maxR * 2.8
    camera.position.set(dist * 0.7, dist * 0.6, dist * 0.7)
    camera.lookAt(0, 0, 0)

    renderer.render(scene, camera)

    return () => {
      geo.dispose()
      mat.dispose()
      renderer.dispose()
    }
  }, [shape, size])

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      style={{ width: size, height: size, display: 'block' }}
    />
  )
}
