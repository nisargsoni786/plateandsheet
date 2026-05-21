import { useEffect, useRef, useState } from 'react'
import type { FlatPattern } from '../../types/shapes'

interface Props {
  pattern: FlatPattern
  showDimensions?: boolean
  zoom?: number
  showGrid?: boolean
}

// ── dimension drawing helpers ─────────────────────────────────────────────────

function drawArrowHead(ctx: CanvasRenderingContext2D, fromX: number, fromY: number, toX: number, toY: number, size = 6) {
  const angle = Math.atan2(toY - fromY, toX - fromX)
  ctx.beginPath()
  ctx.moveTo(toX, toY)
  ctx.lineTo(toX - size * Math.cos(angle - Math.PI / 6), toY - size * Math.sin(angle - Math.PI / 6))
  ctx.lineTo(toX - size * Math.cos(angle + Math.PI / 6), toY - size * Math.sin(angle + Math.PI / 6))
  ctx.closePath()
  ctx.fill()
}

function drawLinearDim(
  ctx: CanvasRenderingContext2D,
  x1: number, y1: number,
  x2: number, y2: number,
  offset: number,    // perpendicular offset from line
  label: string,
  horizontal: boolean
) {
  ctx.save()
  ctx.strokeStyle = '#64748b'
  ctx.fillStyle = '#64748b'
  ctx.lineWidth = 0.8
  ctx.setLineDash([])
  ctx.font = '11px "SF Mono", "Fira Code", monospace'

  if (horizontal) {
    const dimY = Math.max(y1, y2) + offset
    // Extension lines
    ctx.beginPath()
    ctx.moveTo(x1, y1); ctx.lineTo(x1, dimY + 4); ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x2, y2); ctx.lineTo(x2, dimY + 4); ctx.stroke()
    // Dim line
    ctx.beginPath()
    ctx.moveTo(x1, dimY); ctx.lineTo(x2, dimY); ctx.stroke()
    // Arrows
    drawArrowHead(ctx, x2, dimY, x1, dimY)
    drawArrowHead(ctx, x1, dimY, x2, dimY)
    // Text
    const mx = (x1 + x2) / 2
    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'
    ctx.fillText(label, mx, dimY - 3)
  } else {
    // Vertical dimension
    const dimX = Math.min(x1, x2) - offset
    ctx.beginPath()
    ctx.moveTo(x1, y1); ctx.lineTo(dimX - 4, y1); ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(x2, y2); ctx.lineTo(dimX - 4, y2); ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(dimX, y1); ctx.lineTo(dimX, y2); ctx.stroke()
    drawArrowHead(ctx, dimX, y2, dimX, y1)
    drawArrowHead(ctx, dimX, y1, dimX, y2)
    const my = (y1 + y2) / 2
    ctx.save()
    ctx.translate(dimX - 6, my)
    ctx.rotate(-Math.PI / 2)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'
    ctx.fillText(label, 0, 0)
    ctx.restore()
  }

  ctx.restore()
}

// ── component ─────────────────────────────────────────────────────────────────

export default function FlatPatternView({ pattern, showDimensions = true, zoom = 1.0, showGrid = false }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Feature 2 & 3: seam rotation + pattern rotate/flip state
  const [seamRotation, setSeamRotation] = useState(0)
  const [patternRotation, setPatternRotation] = useState(0)
  const [flipH, setFlipH] = useState(false)
  const [flipV, setFlipV] = useState(false)

  // Combined CSS transform applied to canvas wrapper
  const totalRotation = patternRotation + seamRotation
  const canvasTransform = `rotate(${totalRotation}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const dpr = window.devicePixelRatio || 1
    const w = container.clientWidth
    const h = container.clientHeight
    canvas.width = w * dpr
    canvas.height = h * dpr
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    const ctx = canvas.getContext('2d')!
    ctx.scale(dpr, dpr)

    ctx.clearRect(0, 0, w, h)

    if (!pattern.outline.length) {
      ctx.fillStyle = '#475569'
      ctx.font = '13px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('No pattern — select a shape and switch to Flat Pattern view', w / 2, h / 2)
      return
    }

    // ── Bounding box ────────────────────────────────────────────────────────
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
    for (const p of pattern.outline) {
      if (p.x < minX) minX = p.x
      if (p.x > maxX) maxX = p.x
      if (p.y < minY) minY = p.y
      if (p.y > maxY) maxY = p.y
    }

    // Reserve space for dimension annotations
    const padLeft = 60, padRight = 30, padTop = 30, padBottom = 60

    const scaleX = (w - padLeft - padRight) / (maxX - minX || 1)
    const scaleY = (h - padTop - padBottom) / (maxY - minY || 1)
    // Apply zoom on top of fit-to-canvas scale
    const scale = Math.min(scaleX, scaleY) * zoom

    const drawW = (maxX - minX) * scale
    const drawH = (maxY - minY) * scale
    const offX = padLeft + ((w - padLeft - padRight) - drawW) / 2
    const offY = padTop  + ((h - padTop  - padBottom) - drawH) / 2

    function tx(x: number) { return offX + (x - minX) * scale }
    function ty(y: number) { return h - (offY + (y - minY) * scale) }   // flip Y (canvas Y down, pattern Y up)

    // ── Background grid ─────────────────────────────────────────────────────
    if (showGrid) {
      const minorSpacingMm = 10
      const majorSpacingMm = 100
      const minorSpacingPx = minorSpacingMm * scale
      const majorSpacingPx = majorSpacingMm * scale

      // Draw minor grid lines
      ctx.save()
      ctx.lineWidth = 0.5

      // Vertical minor lines
      ctx.strokeStyle = 'rgba(255,255,255,0.07)'
      ctx.beginPath()
      const startX = offX % minorSpacingPx
      for (let x = startX; x <= w; x += minorSpacingPx) {
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
      }
      ctx.stroke()

      // Horizontal minor lines
      ctx.beginPath()
      const startY = offY % minorSpacingPx
      for (let y = startY; y <= h; y += minorSpacingPx) {
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
      }
      ctx.stroke()

      // Vertical major lines
      ctx.strokeStyle = 'rgba(255,255,255,0.13)'
      ctx.beginPath()
      const startXMajor = offX % majorSpacingPx
      for (let x = startXMajor; x <= w; x += majorSpacingPx) {
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
      }
      ctx.stroke()

      // Horizontal major lines
      ctx.beginPath()
      const startYMajor = offY % majorSpacingPx
      for (let y = startYMajor; y <= h; y += majorSpacingPx) {
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
      }
      ctx.stroke()

      ctx.restore()
    }

    // ── Background fill ─────────────────────────────────────────────────────
    ctx.beginPath()
    const first = pattern.outline[0]
    ctx.moveTo(tx(first.x), ty(first.y))
    for (const p of pattern.outline.slice(1)) ctx.lineTo(tx(p.x), ty(p.y))
    ctx.closePath()
    ctx.fillStyle = 'rgba(59, 130, 246, 0.04)'
    ctx.fill()

    // ── Pattern outline ─────────────────────────────────────────────────────
    ctx.beginPath()
    ctx.moveTo(tx(first.x), ty(first.y))
    for (const p of pattern.outline.slice(1)) ctx.lineTo(tx(p.x), ty(p.y))
    ctx.closePath()
    ctx.strokeStyle = '#cbd5e1'
    ctx.lineWidth = 1.5
    ctx.setLineDash([])
    ctx.stroke()

    // ── Fold lines (Feature 5: add FOLD labels) ─────────────────────────────
    ctx.strokeStyle = '#3b82f6'
    ctx.lineWidth = 1
    ctx.setLineDash([5, 4])
    for (const [a, b] of pattern.foldLines) {
      ctx.beginPath()
      ctx.moveTo(tx(a.x), ty(a.y))
      ctx.lineTo(tx(b.x), ty(b.y))
      ctx.stroke()
    }
    // Feature 5: FOLD text labels at midpoint of each fold line
    if (showDimensions) {
      for (const [a, b] of pattern.foldLines) {
        const mx = (tx(a.x) + tx(b.x)) / 2
        const my = (ty(a.y) + ty(b.y)) / 2
        const angle = Math.atan2(ty(b.y) - ty(a.y), tx(b.x) - tx(a.x))
        ctx.save()
        ctx.translate(mx, my)
        ctx.rotate(angle)
        ctx.fillStyle = '#60a5fa'
        ctx.font = `${8 * dpr}px sans-serif`
        ctx.textAlign = 'center'
        ctx.fillText('FOLD', 0, -4 * dpr)
        ctx.restore()
      }
    }

    // ── Seam line ───────────────────────────────────────────────────────────
    if (pattern.seamLine) {
      ctx.strokeStyle = '#f59e0b'
      ctx.lineWidth = 1
      ctx.setLineDash([4, 3])
      ctx.beginPath()
      ctx.moveTo(tx(pattern.seamLine[0].x), ty(pattern.seamLine[0].y))
      ctx.lineTo(tx(pattern.seamLine[1].x), ty(pattern.seamLine[1].y))
      ctx.stroke()
    }

    ctx.setLineDash([])

    // ── Auto dimensions ─────────────────────────────────────────────────────
    if (showDimensions) {
      const W = maxX - minX
      const H = maxY - minY

      const px1 = tx(minX), px2 = tx(maxX)
      const py1 = ty(minY), py2 = ty(maxY)  // note: py2 < py1 because Y is flipped

      // Width dimension (below pattern)
      drawLinearDim(
        ctx,
        px1, py1, px2, py1,
        28,
        `${W.toFixed(1)} mm`,
        true
      )

      // Height dimension (left of pattern)
      drawLinearDim(
        ctx,
        px1, py1, px1, py2,
        28,
        `${H.toFixed(1)} mm`,
        false
      )

      // Fold line count labels (side offset)
      ctx.save()
      ctx.fillStyle = '#3b82f6'
      ctx.font = '10px sans-serif'
      ctx.textAlign = 'left'
      pattern.foldLines.forEach(([a, b], i) => {
        const mx = (tx(a.x) + tx(b.x)) / 2 + 4
        const my = (ty(a.y) + ty(b.y)) / 2
        ctx.fillText(`Fold ${i + 1}`, mx, my)
      })
      ctx.restore()

      // Feature 4: TL (True Length) annotation on longest diagonal edge of outline
      const outline = pattern.outline
      let longestEdge = { len: 0, p1: { x: 0, y: 0 }, p2: { x: 0, y: 0 } }
      for (let i = 0; i < outline.length - 1; i++) {
        const dx = outline[i + 1].x - outline[i].x
        const dy = outline[i + 1].y - outline[i].y
        const len = Math.sqrt(dx * dx + dy * dy)
        const angleDeg = Math.abs(Math.atan2(dy, dx) * 180 / Math.PI)
        // Only annotate slanted edges (not purely horizontal/vertical)
        if (len > longestEdge.len && angleDeg > 10 && angleDeg < 80) {
          longestEdge = { len, p1: outline[i], p2: outline[i + 1] }
        }
      }
      if (longestEdge.len > 0) {
        const mx = (tx(longestEdge.p1.x) + tx(longestEdge.p2.x)) / 2
        const my = (ty(longestEdge.p1.y) + ty(longestEdge.p2.y)) / 2
        const edgeAngle = Math.atan2(
          ty(longestEdge.p2.y) - ty(longestEdge.p1.y),
          tx(longestEdge.p2.x) - tx(longestEdge.p1.x)
        )
        ctx.save()
        ctx.translate(mx, my)
        ctx.rotate(edgeAngle)
        ctx.fillStyle = '#f59e0b'
        ctx.font = `${10 * dpr}px monospace`
        ctx.textAlign = 'center'
        ctx.fillText(`TL: ${longestEdge.len.toFixed(1)}`, 0, -6 * dpr)
        ctx.restore()
      }
    }

    // ── Scale label ─────────────────────────────────────────────────────────
    {
      const baseScale = Math.min(scaleX, scaleY)
      const scaleLabel = baseScale >= 1
        ? `1:1`
        : `1:${(1 / baseScale).toFixed(1)}`
      ctx.save()
      ctx.fillStyle = '#475569'
      ctx.font = '10px monospace'
      ctx.textAlign = 'right'
      ctx.textBaseline = 'bottom'
      ctx.fillText(`Scale ${scaleLabel}  Zoom ${Math.round(zoom * 100)}%`, w - 10, h - 8)
      ctx.restore()
    }
  }, [pattern, showDimensions, zoom, showGrid])

  return (
    <div className="w-full h-full relative flex flex-col">
      {/* Canvas with CSS rotation/flip transform (Features 2 & 3) */}
      <div ref={containerRef} className="flex-1 relative overflow-hidden">
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ transformOrigin: 'center', transform: canvasTransform }}
        >
          <canvas ref={canvasRef} className="absolute inset-0" />
        </div>
      </div>

      {/* Bottom control bar: rotate/flip + seam rotation (Features 2 & 3) */}
      <div className="flex items-center justify-center gap-3 px-4 py-2 bg-surface-2/90 border-t border-border flex-shrink-0">
        {/* Rotate / Flip buttons */}
        <button
          onClick={() => setPatternRotation(r => r - 90)}
          title="Rotate CCW 90°"
          className="w-7 h-7 flex items-center justify-center rounded text-text-muted hover:text-text-primary hover:bg-surface-3 transition-colors text-sm"
        >
          ↺
        </button>
        <button
          onClick={() => setPatternRotation(r => r + 90)}
          title="Rotate CW 90°"
          className="w-7 h-7 flex items-center justify-center rounded text-text-muted hover:text-text-primary hover:bg-surface-3 transition-colors text-sm"
        >
          ↻
        </button>
        <button
          onClick={() => setFlipH(f => !f)}
          title="Flip Horizontal"
          className={`w-7 h-7 flex items-center justify-center rounded transition-colors text-sm ${flipH ? 'text-accent bg-accent/10' : 'text-text-muted hover:text-text-primary hover:bg-surface-3'}`}
        >
          ↔
        </button>
        <button
          onClick={() => setFlipV(f => !f)}
          title="Flip Vertical"
          className={`w-7 h-7 flex items-center justify-center rounded transition-colors text-sm ${flipV ? 'text-accent bg-accent/10' : 'text-text-muted hover:text-text-primary hover:bg-surface-3'}`}
        >
          ↕
        </button>

        <div className="w-px h-4 bg-border mx-1" />

        {/* Seam angle slider */}
        <span className="text-xs text-text-muted">Seam:</span>
        <input
          type="range"
          min={0}
          max={360}
          value={seamRotation}
          onChange={e => setSeamRotation(Number(e.target.value))}
          className="w-24 accent-accent"
        />
        <span className="text-xs text-text-muted font-mono w-8">{seamRotation}°</span>
        <button
          onClick={() => setSeamRotation(0)}
          title="Reset seam rotation"
          className="text-xs text-text-muted hover:text-text-primary transition-colors"
        >
          ↺
        </button>

        {/* Reset all */}
        {(patternRotation !== 0 || flipH || flipV) && (
          <>
            <div className="w-px h-4 bg-border mx-1" />
            <button
              onClick={() => { setPatternRotation(0); setFlipH(false); setFlipV(false) }}
              className="text-[10px] text-text-muted hover:text-text-primary transition-colors px-1"
            >
              Reset
            </button>
          </>
        )}
      </div>
    </div>
  )
}
