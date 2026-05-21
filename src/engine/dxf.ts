/**
 * DXF R12 ASCII writer
 * Produces a valid AutoCAD R12 DXF that any CAD / CNC software can open.
 *
 * Layers:
 *   PNS_OUTLINE  — pattern outline (white)
 *   PNS_FOLD     — fold / bend lines (blue)
 *   PNS_SEAM     — seam line (yellow)
 *   PNS_DIM      — dimension annotations (cyan)
 */

import type { FlatPattern } from '../types/shapes'

// ── helpers ───────────────────────────────────────────────────────────────────

function g(code: number, value: string | number): string {
  return `${String(code).padStart(3)}\n${value}\n`
}

function fmt(n: number): string {
  return n.toFixed(4)
}

// ── section builders ──────────────────────────────────────────────────────────

function headerSection(): string {
  return (
    g(0, 'SECTION') +
    g(2, 'HEADER') +
    g(9, '$ACADVER') + g(1, 'AC1009') +
    g(9, '$INSUNITS') + g(70, 4) +          // 4 = millimetres
    g(9, '$EXTMIN') + g(10, 0) + g(20, 0) + g(30, 0) +
    g(9, '$EXTMAX') + g(10, 9999) + g(20, 9999) + g(30, 0) +
    g(0, 'ENDSEC')
  )
}

function tablesSection(): string {
  const layers = [
    { name: 'PNS_OUTLINE', color: 7 },   // white
    { name: 'PNS_FOLD',    color: 5 },   // blue
    { name: 'PNS_SEAM',    color: 2 },   // yellow
    { name: 'PNS_DIM',     color: 4 },   // cyan
  ]

  const layerDefs = layers.map(l =>
    g(0, 'LAYER') +
    g(2, l.name) +
    g(70, 0) +                            // flags (0 = on)
    g(62, l.color) +
    g(6, 'CONTINUOUS')
  ).join('')

  return (
    g(0, 'SECTION') +
    g(2, 'TABLES') +
    g(0, 'TABLE') + g(2, 'LAYER') + g(70, layers.length) +
    layerDefs +
    g(0, 'ENDTAB') +
    g(0, 'ENDSEC')
  )
}

function polyline(points: { x: number; y: number }[], layer: string, closed = true): string {
  if (points.length < 2) return ''

  let out =
    g(0, 'POLYLINE') +
    g(8, layer) +
    g(66, 1) +                            // vertices follow
    g(70, closed ? 1 : 0) +              // 1 = closed
    g(10, 0) + g(20, 0) + g(30, 0)

  for (const p of points) {
    out +=
      g(0, 'VERTEX') +
      g(8, layer) +
      g(10, fmt(p.x)) +
      g(20, fmt(p.y)) +
      g(30, fmt(0))
  }

  out += g(0, 'SEQEND') + g(8, layer)
  return out
}

function line(
  x1: number, y1: number,
  x2: number, y2: number,
  layer: string
): string {
  return (
    g(0, 'LINE') +
    g(8, layer) +
    g(10, fmt(x1)) + g(20, fmt(y1)) + g(30, 0) +
    g(11, fmt(x2)) + g(21, fmt(y2)) + g(31, 0)
  )
}

function linearDim(
  x1: number, y1: number,
  x2: number, y2: number,
  dimX: number, dimY: number,
  label: string,
  layer = 'PNS_DIM'
): string {
  // DXF R12 TEXT entity used as a simple stand-in for dimension labels
  // (full DIMENSION entity requires R13+ properly)
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  const dist = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)
  const textStr = label || fmt(dist)

  return (
    // Extension lines
    line(x1, y1, x1, dimY, layer) +
    line(x2, y2, x2, dimY, layer) +
    // Dimension line
    line(x1, dimY, x2, dimY, layer) +
    // Arrows (small lines)
    line(x1, dimY, x1 + 4, dimY - 1.5, layer) +
    line(x1, dimY, x1 + 4, dimY + 1.5, layer) +
    line(x2, dimY, x2 - 4, dimY - 1.5, layer) +
    line(x2, dimY, x2 - 4, dimY + 1.5, layer) +
    // Text
    g(0, 'TEXT') +
    g(8, layer) +
    g(10, fmt(mx)) + g(20, fmt(dimY + 3)) + g(30, 0) +
    g(40, 8) +                            // text height 8mm
    g(1, textStr) +
    g(72, 1) +                            // horizontal justification: centre
    g(11, fmt(mx)) + g(21, fmt(dimY + 3)) + g(31, 0)
  )
}

function entitiesSection(pattern: FlatPattern, shapeName: string): string {
  const { outline, foldLines, seamLine, boundingBox } = pattern

  let entities = ''

  // ── Outline ────────────────────────────────────────────────────────────────
  if (outline.length) {
    entities += polyline(outline, 'PNS_OUTLINE', true)
  }

  // ── Fold lines ─────────────────────────────────────────────────────────────
  for (const [a, b] of foldLines) {
    entities += line(a.x, a.y, b.x, b.y, 'PNS_FOLD')
  }

  // ── Seam line ──────────────────────────────────────────────────────────────
  if (seamLine) {
    entities += line(seamLine[0].x, seamLine[0].y, seamLine[1].x, seamLine[1].y, 'PNS_SEAM')
  }

  // ── Auto dimensions (width + height) ──────────────────────────────────────
  if (outline.length) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
    for (const p of outline) {
      if (p.x < minX) minX = p.x
      if (p.x > maxX) maxX = p.x
      if (p.y < minY) minY = p.y
      if (p.y > maxY) maxY = p.y
    }

    const dimOffset = 30
    const W = (maxX - minX).toFixed(1)
    const H = (maxY - minY).toFixed(1)

    // Width dimension below pattern
    entities += linearDim(
      minX, minY, maxX, minY,
      (minX + maxX) / 2, minY - dimOffset,
      `W=${W}mm`
    )

    // Height dimension to the left of pattern (rotated via two vertical lines)
    entities += linearDim(
      minX, minY, minX, maxY,
      minX - dimOffset, (minY + maxY) / 2,
      `H=${H}mm`
    )
  }

  // ── Title text ─────────────────────────────────────────────────────────────
  if (outline.length) {
    let minX = Infinity, maxX = -Infinity, maxY = -Infinity
    for (const p of outline) {
      if (p.x < minX) minX = p.x
      if (p.x > maxX) maxX = p.x
      if (p.y > maxY) maxY = p.y
    }
    entities +=
      g(0, 'TEXT') +
      g(8, 'PNS_DIM') +
      g(10, fmt((minX + maxX) / 2)) + g(20, fmt(maxY + 20)) + g(30, 0) +
      g(40, 10) +
      g(1, shapeName) +
      g(72, 1) +
      g(11, fmt((minX + maxX) / 2)) + g(21, fmt(maxY + 20)) + g(31, 0)
  }

  return g(0, 'SECTION') + g(2, 'ENTITIES') + entities + g(0, 'ENDSEC')
}

// ── Public API ────────────────────────────────────────────────────────────────

export function buildDXF(pattern: FlatPattern, shapeName = 'Pattern'): string {
  return (
    headerSection() +
    tablesSection() +
    entitiesSection(pattern, shapeName) +
    g(0, 'EOF')
  )
}

export function downloadDXF(pattern: FlatPattern, shapeName = 'pattern'): void {
  const content = buildDXF(pattern, shapeName)
  const blob = new Blob([content], { type: 'application/dxf' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${shapeName.toLowerCase().replace(/\s+/g, '-')}.dxf`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
