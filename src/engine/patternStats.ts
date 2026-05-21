/**
 * Compute geometric statistics from a flat pattern.
 */
import type { FlatPattern, Point2D } from '../types/shapes'

export interface PatternStats {
  area: number          // mm²
  perimeter: number     // mm
  boundingWidth: number
  boundingHeight: number
  sheetWidth: number    // next standard sheet size that fits
  sheetHeight: number
}

// Standard sheet sizes (mm) — common in fabrication
const STANDARD_SHEETS: [number, number][] = [
  [1000, 2000],
  [1250, 2500],
  [1500, 3000],
  [2000, 4000],
  [2500, 6000],
]

function polygonArea(pts: Point2D[]): number {
  // Shoelace formula
  let area = 0
  const n = pts.length
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    area += pts[i].x * pts[j].y
    area -= pts[j].x * pts[i].y
  }
  return Math.abs(area) / 2
}

function polygonPerimeter(pts: Point2D[]): number {
  let len = 0
  const n = pts.length
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n
    const dx = pts[j].x - pts[i].x
    const dy = pts[j].y - pts[i].y
    len += Math.sqrt(dx * dx + dy * dy)
  }
  return len
}

function fitSheet(w: number, h: number): [number, number] {
  for (const [sw, sh] of STANDARD_SHEETS) {
    if ((w <= sw && h <= sh) || (h <= sw && w <= sh)) {
      return [sw, sh]
    }
  }
  return [Math.ceil(w / 100) * 100, Math.ceil(h / 100) * 100]
}

export function computePatternStats(pattern: FlatPattern): PatternStats | null {
  if (!pattern.outline.length) return null

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
  for (const p of pattern.outline) {
    if (p.x < minX) minX = p.x
    if (p.x > maxX) maxX = p.x
    if (p.y < minY) minY = p.y
    if (p.y > maxY) maxY = p.y
  }

  const bw = maxX - minX
  const bh = maxY - minY

  const [sw, sh] = fitSheet(bw, bh)

  return {
    area: polygonArea(pattern.outline),
    perimeter: polygonPerimeter(pattern.outline),
    boundingWidth: bw,
    boundingHeight: bh,
    sheetWidth: sw,
    sheetHeight: sh,
  }
}
