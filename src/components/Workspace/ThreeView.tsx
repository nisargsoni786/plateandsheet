import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react'
import * as THREE from 'three'
import type { WireframeModel } from '../../types/shapes'

export interface ThreeViewHandle {
  resetView: () => void
  fitToModel: () => void
  setPreset: (preset: 'iso' | 'top' | 'front' | 'side') => void
}

interface Props {
  model: WireframeModel
}

const ThreeView = forwardRef<ThreeViewHandle, Props>(function ThreeView({ model }, ref) {
  const mountRef = useRef<HTMLDivElement>(null)
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    animFrame: number
    spherical: { theta: number; phi: number; radius: number }
    modelRadius: number
    updateCamera: () => void
  } | null>(null)

  useImperativeHandle(ref, () => ({
    resetView() {
      const s = stateRef.current
      if (!s) return
      s.spherical.theta = Math.PI / 4
      s.spherical.phi = Math.PI / 3
      s.spherical.radius = s.modelRadius * 3
      s.updateCamera()
    },
    fitToModel() {
      const s = stateRef.current
      if (!s) return
      s.spherical.radius = s.modelRadius * 2.5
      s.updateCamera()
    },
    setPreset(preset) {
      const s = stateRef.current
      if (!s) return
      switch (preset) {
        case 'iso':   s.spherical.theta = Math.PI / 4;  s.spherical.phi = Math.PI / 3; break
        case 'top':   s.spherical.theta = 0;             s.spherical.phi = 0.01; break
        case 'front': s.spherical.theta = 0;             s.spherical.phi = Math.PI / 2; break
        case 'side':  s.spherical.theta = Math.PI / 2;  s.spherical.phi = Math.PI / 2; break
      }
      s.spherical.radius = s.modelRadius * 3
      s.updateCamera()
    },
  }))

  useEffect(() => {
    const el = mountRef.current
    if (!el) return

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setClearColor(0x1e222a)
    el.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 10000)
    const spherical = { theta: Math.PI / 4, phi: Math.PI / 3, radius: 800 }

    function updateCamera() {
      camera.position.set(
        spherical.radius * Math.sin(spherical.phi) * Math.sin(spherical.theta),
        spherical.radius * Math.cos(spherical.phi),
        spherical.radius * Math.sin(spherical.phi) * Math.cos(spherical.theta),
      )
      camera.lookAt(0, 0, 0)
    }

    updateCamera()

    const grid = new THREE.GridHelper(600, 12, 0x353b47, 0x2e3340)
    scene.add(grid)

    let animFrame = 0
    function animate() {
      animFrame = requestAnimationFrame(animate)
      renderer.render(scene, camera)
    }

    function resize() {
      const w = el!.clientWidth, h = el!.clientHeight
      renderer.setSize(w, h)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }

    const ro = new ResizeObserver(resize)
    ro.observe(el)
    resize()
    animate()

    let isDragging = false
    let isPanning = false
    let lastMouse = { x: 0, y: 0 }
    const panOffset = new THREE.Vector3()

    function onMouseDown(e: MouseEvent) {
      if (e.button === 2) { isPanning = true }
      else { isDragging = true }
      lastMouse = { x: e.clientX, y: e.clientY }
    }
    function onMouseMove(e: MouseEvent) {
      const dx = e.clientX - lastMouse.x
      const dy = e.clientY - lastMouse.y
      if (isDragging) {
        spherical.theta -= dx * 0.01
        spherical.phi = Math.max(0.05, Math.min(Math.PI - 0.05, spherical.phi - dy * 0.01))
        updateCamera()
      } else if (isPanning) {
        const panSpeed = spherical.radius * 0.001
        panOffset.x -= dx * panSpeed
        panOffset.y += dy * panSpeed
        camera.position.x += panOffset.x * 0.1
        camera.position.y += panOffset.y * 0.1
      }
      lastMouse = { x: e.clientX, y: e.clientY }
    }
    function onMouseUp() { isDragging = false; isPanning = false }
    function onWheel(e: WheelEvent) {
      e.preventDefault()
      spherical.radius = Math.max(50, Math.min(5000, spherical.radius * (1 + e.deltaY * 0.001)))
      updateCamera()
    }
    function onContextMenu(e: MouseEvent) { e.preventDefault() }

    renderer.domElement.addEventListener('mousedown', onMouseDown)
    renderer.domElement.addEventListener('contextmenu', onContextMenu)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    renderer.domElement.addEventListener('wheel', onWheel, { passive: false })

    stateRef.current = { renderer, scene, camera, animFrame, spherical, modelRadius: 300, updateCamera }

    return () => {
      cancelAnimationFrame(animFrame)
      ro.disconnect()
      renderer.domElement.removeEventListener('mousedown', onMouseDown)
      renderer.domElement.removeEventListener('contextmenu', onContextMenu)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', onMouseUp)
      renderer.domElement.removeEventListener('wheel', onWheel)
      renderer.dispose()
      el.innerHTML = ''
      stateRef.current = null
    }
  }, [])

  // Update wireframe when model changes
  useEffect(() => {
    const state = stateRef.current
    if (!state) return

    const toRemove = state.scene.children.filter(c => c.userData['isWireframe'])
    toRemove.forEach(c => {
      state.scene.remove(c)
      if (c instanceof THREE.LineSegments) {
        c.geometry.dispose()
        ;(c.material as THREE.Material).dispose()
      }
    })

    if (!model.edges.length) return

    let cx = 0, cy = 0, cz = 0
    for (const [a, b] of model.edges) {
      cx += a.x + b.x; cy += a.y + b.y; cz += a.z + b.z
    }
    const n = model.edges.length * 2
    cx /= n; cy /= n; cz /= n

    const positions: number[] = []
    for (const [a, b] of model.edges) {
      positions.push(a.x - cx, a.z - cz, -(a.y - cy))
      positions.push(b.x - cx, b.z - cz, -(b.y - cy))
    }

    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    const mat = new THREE.LineBasicMaterial({ color: 0x3b82f6 })
    const lines = new THREE.LineSegments(geo, mat)
    lines.userData['isWireframe'] = true
    state.scene.add(lines)

    geo.computeBoundingSphere()
    const r = geo.boundingSphere?.radius ?? 300
    state.modelRadius = r
    state.spherical.radius = r * 3
    state.updateCamera()
  }, [model])

  return <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
})

export default ThreeView
