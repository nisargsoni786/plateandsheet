import type { FlatPattern } from '../types/shapes'

export interface PrintOptions {
  showFoldLines: boolean
  showSeamLine: boolean
  showDimensions: boolean
  showGrid: boolean
  showStamp: boolean
  scaleMode: 'fit' | 'full' | 'custom' | 'tiled'
  customScale: number          // e.g. 0.2 means 1:5
  shapeName: string
  projectNumber: string
  itemNumber: string
  params: Record<string, unknown>
}

export const PAPER_SIZES: Record<string, [number, number]> = {
  A4:       [210,  297],
  A3:       [297,  420],
  A2:       [420,  594],
  A1:       [594,  841],
  A0:       [841, 1189],
  Letter:   [216,  279],
  Tabloid:  [279,  432],
  Legal:    [216,  356],
}

export function getPaperSizes() {
  return Object.keys(PAPER_SIZES)
}

// ── drawing helpers ────────────────────────────────────────────────────────────

function arrowHead(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, size: number) {
  const angle = Math.atan2(y2 - y1, x2 - x1)
  ctx.beginPath()
  ctx.moveTo(x2, y2)
  ctx.lineTo(x2 - size * Math.cos(angle - Math.PI / 7), y2 - size * Math.sin(angle - Math.PI / 7))
  ctx.lineTo(x2 - size * Math.cos(angle + Math.PI / 7), y2 - size * Math.sin(angle + Math.PI / 7))
  ctx.closePath()
  ctx.fill()
}

function drawDimH(
  ctx: CanvasRenderingContext2D,
  x1: number, y1: number, x2: number,
  dimY: number, label: string, fontSize: number
) {
  const A = 5
  ctx.strokeStyle = '#333'; ctx.fillStyle = '#333'
  ctx.lineWidth = 0.6; ctx.setLineDash([])
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1, dimY + A); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(x2, y1); ctx.lineTo(x2, dimY + A); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(x1, dimY); ctx.lineTo(x2, dimY); ctx.stroke()
  arrowHead(ctx, x2, dimY, x1, dimY, A)
  arrowHead(ctx, x1, dimY, x2, dimY, A)
  ctx.font = `${fontSize}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'
  ctx.fillText(label, (x1 + x2) / 2, dimY - 2)
}

function drawDimV(
  ctx: CanvasRenderingContext2D,
  y1: number, y2: number, x1: number,
  dimX: number, label: string, fontSize: number
) {
  const A = 5
  ctx.strokeStyle = '#333'; ctx.fillStyle = '#333'
  ctx.lineWidth = 0.6; ctx.setLineDash([])
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(dimX - A, y1); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(x1, y2); ctx.lineTo(dimX - A, y2); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(dimX, y1); ctx.lineTo(dimX, y2); ctx.stroke()
  arrowHead(ctx, dimX, y2, dimX, y1, A)
  arrowHead(ctx, dimX, y1, dimX, y2, A)
  ctx.save()
  ctx.translate(dimX - A - 2, (y1 + y2) / 2)
  ctx.rotate(-Math.PI / 2)
  ctx.font = `${fontSize}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'
  ctx.fillText(label, 0, 0)
  ctx.restore()
}

// ── main render function ────────────────────────────────────────────────────────

export function renderPatternToDataUrl(
  pattern: FlatPattern,
  paperName: string,
  orientation: 'portrait' | 'landscape',
  options: PrintOptions,
): string {
  const [pw, ph] = PAPER_SIZES[paperName] ?? [210, 297]
  const [paperW, paperH] = orientation === 'landscape' ? [ph, pw] : [pw, ph]

  const DPI = 150
  const pxW = Math.round((paperW / 25.4) * DPI)
  const pxH = Math.round((paperH / 25.4) * DPI)

  const canvas = document.createElement('canvas')
  canvas.width = pxW
  canvas.height = pxH
  const ctx = canvas.getContext('2d')!

  // White background
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, pxW, pxH)

  // Outer border frame
  ctx.strokeStyle = '#555555'
  ctx.lineWidth = 2
  ctx.strokeRect(8, 8, pxW - 16, pxH - 16)

  if (!pattern.outline.length) {
    ctx.fillStyle = '#888'
    ctx.font = '14px Arial'
    ctx.textAlign = 'center'
    ctx.fillText('No pattern data', pxW / 2, pxH / 2)
    return canvas.toDataURL()
  }

  // ── stamp area ──────────────────────────────────────────────────────────────
  const STAMP_H = options.showStamp ? Math.round(pxH * 0.1) : 0
  const margin = Math.round(pxW * 0.05)

  const availW = pxW - 2 * margin
  const availH = pxH - 2 * margin - STAMP_H

  // ── normalise coordinate bounds from actual outline points ──────────────────
  // (pattern.boundingBox gives w/h but not the origin offset — outline points
  //  may start at e.g. x=120 not x=0, causing the pattern to draw off-canvas)
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
  for (const pt of pattern.outline) {
    if (pt.x < minX) minX = pt.x; if (pt.x > maxX) maxX = pt.x
    if (pt.y < minY) minY = pt.y; if (pt.y > maxY) maxY = pt.y
  }
  const patW = (maxX - minX) || 1
  const patH = (maxY - minY) || 1

  // ── compute scale ───────────────────────────────────────────────────────────
  let scale: number
  const mmPerPx = 25.4 / DPI

  if (options.scaleMode === 'full') {
    scale = 1 / mmPerPx  // 1 mm of pattern = 1 mm on paper
  } else if (options.scaleMode === 'custom') {
    scale = options.customScale / mmPerPx
  } else {
    // fit — scale pattern to fill available area
    scale = Math.min(availW / patW, availH / patH)
  }

  const drawW = patW * scale
  const drawH = patH * scale

  // Centre pattern in the available area
  const offX = margin + (availW - drawW) / 2
  const offY = margin + (availH - drawH) / 2

  // Coordinate transforms: pattern mm → canvas px, with Y-flip (canvas Y↓, pattern Y↑)
  function cx(x: number) { return offX + (x - minX) * scale }
  function cy(y: number) { return offY + (maxY - y) * scale }

  // ── grid ────────────────────────────────────────────────────────────────────
  if (options.showGrid) {
    const minor = 10 * scale
    const major = 100 * scale
    for (let x = offX % minor; x < pxW; x += minor) {
      const isMajor = Math.abs((x - offX % major)) < 0.5 || Math.abs((x - offX % major) - major) < 0.5
      ctx.strokeStyle = isMajor ? 'rgba(0,0,0,0.10)' : 'rgba(0,0,0,0.04)'
      ctx.lineWidth = 0.4
      ctx.beginPath(); ctx.moveTo(x, margin); ctx.lineTo(x, margin + availH); ctx.stroke()
    }
    for (let y = offY % minor; y < pxH - STAMP_H; y += minor) {
      const isMajor = Math.abs((y - offY % major)) < 0.5 || Math.abs((y - offY % major) - major) < 0.5
      ctx.strokeStyle = isMajor ? 'rgba(0,0,0,0.10)' : 'rgba(0,0,0,0.04)'
      ctx.lineWidth = 0.4
      ctx.beginPath(); ctx.moveTo(margin, y); ctx.lineTo(margin + availW, y); ctx.stroke()
    }
  }

  // ── pattern fill ────────────────────────────────────────────────────────────
  ctx.beginPath()
  ctx.moveTo(cx(pattern.outline[0].x), cy(pattern.outline[0].y))
  for (const pt of pattern.outline.slice(1)) ctx.lineTo(cx(pt.x), cy(pt.y))
  ctx.closePath()
  ctx.fillStyle = 'rgba(200, 220, 255, 0.20)'
  ctx.fill()

  // ── pattern outline ─────────────────────────────────────────────────────────
  ctx.strokeStyle = '#111111'
  ctx.lineWidth = 1.5
  ctx.setLineDash([])
  ctx.beginPath()
  ctx.moveTo(cx(pattern.outline[0].x), cy(pattern.outline[0].y))
  for (const pt of pattern.outline.slice(1)) ctx.lineTo(cx(pt.x), cy(pt.y))
  ctx.closePath()
  ctx.stroke()

  // ── fold lines ──────────────────────────────────────────────────────────────
  if (options.showFoldLines) {
    ctx.strokeStyle = '#1d4ed8'
    ctx.lineWidth = 0.8
    ctx.setLineDash([Math.round(6 * scale / 50 + 3), Math.round(3 * scale / 50 + 2)])
    for (const [a, b] of pattern.foldLines) {
      ctx.beginPath()
      ctx.moveTo(cx(a.x), cy(a.y))
      ctx.lineTo(cx(b.x), cy(b.y))
      ctx.stroke()
    }
    ctx.setLineDash([])

    // FOLD labels at midpoints
    if (options.showDimensions) {
      ctx.fillStyle = '#1d4ed8'
      ctx.font = `${Math.max(7, Math.round(DPI * 0.06))}px Arial`
      for (const [a, b] of pattern.foldLines) {
        const mx = (cx(a.x) + cx(b.x)) / 2
        const my = (cy(a.y) + cy(b.y)) / 2
        const angle = Math.atan2(cy(b.y) - cy(a.y), cx(b.x) - cx(a.x))
        ctx.save()
        ctx.translate(mx, my)
        ctx.rotate(angle)
        ctx.textAlign = 'center'
        ctx.textBaseline = 'bottom'
        ctx.fillText('FOLD', 0, -2)
        ctx.restore()
      }
    }
  }

  // ── seam line ───────────────────────────────────────────────────────────────
  if (options.showSeamLine && pattern.seamLine) {
    const [a, b] = pattern.seamLine
    ctx.strokeStyle = '#b45309'
    ctx.lineWidth = 0.9
    ctx.setLineDash([8, 4])
    ctx.beginPath()
    ctx.moveTo(cx(a.x), cy(a.y))
    ctx.lineTo(cx(b.x), cy(b.y))
    ctx.stroke()
    ctx.setLineDash([])
  }

  // ── dimensions ──────────────────────────────────────────────────────────────
  if (options.showDimensions) {
    const fontSize = Math.max(8, Math.round(DPI * 0.07))
    const dimOff = Math.round(DPI * 0.18)

    // Width dim (below pattern)
    drawDimH(
      ctx,
      cx(0), cy(0),
      cx(patW),
      cy(0) + dimOff,
      `${patW.toFixed(1)} mm`,
      fontSize
    )

    // Height dim (left of pattern)
    drawDimV(
      ctx,
      cy(patH), cy(0),
      cx(0),
      cx(0) - dimOff,
      `${patH.toFixed(1)} mm`,
      fontSize
    )

    // TL annotation: longest slanted edge
    const outline = pattern.outline
    let longestEdge = { len: 0, p1: { x: 0, y: 0 }, p2: { x: 0, y: 0 } }
    for (let i = 0; i < outline.length - 1; i++) {
      const dx = outline[i + 1].x - outline[i].x
      const dy = outline[i + 1].y - outline[i].y
      const len = Math.sqrt(dx * dx + dy * dy)
      const angleDeg = Math.abs(Math.atan2(dy, dx) * 180 / Math.PI)
      if (len > longestEdge.len && angleDeg > 10 && angleDeg < 80) {
        longestEdge = { len, p1: outline[i], p2: outline[i + 1] }
      }
    }
    if (longestEdge.len > 0) {
      const mx = (cx(longestEdge.p1.x) + cx(longestEdge.p2.x)) / 2
      const my = (cy(longestEdge.p1.y) + cy(longestEdge.p2.y)) / 2
      const edgeAngle = Math.atan2(
        cy(longestEdge.p2.y) - cy(longestEdge.p1.y),
        cx(longestEdge.p2.x) - cx(longestEdge.p1.x)
      )
      ctx.save()
      ctx.translate(mx, my)
      ctx.rotate(edgeAngle)
      ctx.fillStyle = '#92400e'
      ctx.font = `${fontSize}px Arial`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'bottom'
      ctx.fillText(`TL: ${longestEdge.len.toFixed(1)} mm`, 0, -3)
      ctx.restore()
    }

    // Scale label (bottom-right of pattern area)
    const scaleFrac = scale * mmPerPx
    const scaleLabel = scaleFrac >= 0.99
      ? 'Scale 1:1'
      : `Scale 1:${(1 / scaleFrac).toFixed(1)}`
    ctx.fillStyle = '#666'
    ctx.font = `${Math.max(7, Math.round(DPI * 0.065))}px Arial`
    ctx.textAlign = 'right'
    ctx.textBaseline = 'top'
    ctx.fillText(scaleLabel, margin + availW, margin + availH + 4)
  }

  // ── title block / stamp ─────────────────────────────────────────────────────
  if (options.showStamp) {
    const sY = pxH - STAMP_H
    ctx.strokeStyle = '#555'
    ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(8, sY); ctx.lineTo(pxW - 8, sY); ctx.stroke()

    // Dividers: split into 3 columns
    const col1 = margin + availW * 0.5
    const col2 = margin + availW * 0.75
    ctx.lineWidth = 0.5
    ctx.beginPath(); ctx.moveTo(col1, sY); ctx.lineTo(col1, pxH - 8); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(col2, sY); ctx.lineTo(col2, pxH - 8); ctx.stroke()

    const tY = sY + Math.round(STAMP_H * 0.25)
    const t2Y = sY + Math.round(STAMP_H * 0.60)
    const bigFont = Math.round(DPI * 0.11)
    const smallFont = Math.round(DPI * 0.07)
    const tinyFont = Math.round(DPI * 0.06)

    // Column 1: Shape name + params
    ctx.fillStyle = '#111'
    ctx.font = `bold ${bigFont}px Arial`
    ctx.textAlign = 'left'
    ctx.textBaseline = 'alphabetic'
    ctx.fillText(options.shapeName, margin + 6, tY)

    ctx.fillStyle = '#555'
    ctx.font = `${tinyFont}px Arial`
    const paramStr = Object.entries(options.params)
      .filter(([k]) => k !== 'shapeType')
      .slice(0, 6)
      .map(([k, v]) => `${k}: ${typeof v === 'number' ? (v as number).toFixed(1) : v}`)
      .join('  ·  ')
    ctx.fillText(paramStr, margin + 6, t2Y, col1 - margin - 12)

    ctx.fillStyle = '#444'
    ctx.font = `${smallFont}px Arial`
    ctx.fillText(
      `Bounding: ${patW.toFixed(0)} × ${patH.toFixed(0)} mm`,
      margin + 6,
      t2Y + smallFont + 4
    )

    // Column 2: Project / Item
    ctx.fillStyle = '#777'
    ctx.font = `${tinyFont}px Arial`
    ctx.textAlign = 'left'
    ctx.fillText('Project No.', col1 + 6, tY - bigFont * 0.15)
    ctx.fillStyle = '#111'
    ctx.font = `bold ${smallFont}px Arial`
    ctx.fillText(options.projectNumber || '—', col1 + 6, tY + smallFont * 0.1)

    ctx.fillStyle = '#777'
    ctx.font = `${tinyFont}px Arial`
    ctx.fillText('Item No.', col1 + 6, t2Y - smallFont * 0.2)
    ctx.fillStyle = '#111'
    ctx.font = `bold ${smallFont}px Arial`
    ctx.fillText(options.itemNumber || '—', col1 + 6, t2Y + smallFont * 0.1)

    // Column 3: Date / Time + software label
    const now = new Date()
    const dateStr = now.toLocaleDateString()
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

    ctx.fillStyle = '#777'
    ctx.font = `${tinyFont}px Arial`
    ctx.textAlign = 'left'
    ctx.fillText('Date', col2 + 6, tY - bigFont * 0.15)
    ctx.fillStyle = '#111'
    ctx.font = `bold ${smallFont}px Arial`
    ctx.fillText(dateStr, col2 + 6, tY + smallFont * 0.1)

    ctx.fillStyle = '#777'
    ctx.font = `${tinyFont}px Arial`
    ctx.fillText('Time', col2 + 6, t2Y - smallFont * 0.2)
    ctx.fillStyle = '#111'
    ctx.font = `bold ${smallFont}px Arial`
    ctx.fillText(timeStr, col2 + 6, t2Y + smallFont * 0.1)

    // Software watermark
    ctx.fillStyle = '#aaa'
    ctx.font = `${tinyFont}px Arial`
    ctx.textAlign = 'right'
    ctx.fillText('PnS Web — Flat Pattern Development', pxW - margin - 6, pxH - 14)
  }

  return canvas.toDataURL('image/png')
}

// ── fit scale helper ──────────────────────────────────────────────────────────
// Returns the scale ratio (< 1 means shrunk) when fitting pattern to paper.
// e.g. 0.12 → "1:8.3"
export function calcFitScale(
  pattern: FlatPattern,
  paperName: string,
  orientation: 'portrait' | 'landscape',
  showStamp: boolean,
): number {
  const [pw, ph] = PAPER_SIZES[paperName] ?? [210, 297]
  const [paperW, paperH] = orientation === 'landscape' ? [ph, pw] : [pw, ph]
  const margin = paperW * 0.05
  const stampH = showStamp ? paperH * 0.1 : 0
  const availW = paperW - 2 * margin
  const availH = paperH - 2 * margin - stampH
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
  for (const pt of pattern.outline) {
    if (pt.x < minX) minX = pt.x; if (pt.x > maxX) maxX = pt.x
    if (pt.y < minY) minY = pt.y; if (pt.y > maxY) maxY = pt.y
  }
  const patW = (maxX - minX) || 1
  const patH = (maxY - minY) || 1
  return Math.min(availW / patW, availH / patH)
}

// ── page count helper ─────────────────────────────────────────────────────────
// Returns how many pages will be needed for the given pattern + settings.
export function calcPageCount(
  pattern: FlatPattern,
  paperName: string,
  orientation: 'portrait' | 'landscape',
  options: Pick<PrintOptions, 'scaleMode' | 'customScale'>,
): { pages: number; cols: number; rows: number } {
  if (options.scaleMode === 'fit') return { pages: 1, cols: 1, rows: 1 }

  const [pw, ph] = PAPER_SIZES[paperName] ?? [210, 297]
  const [paperW, paperH] = orientation === 'landscape' ? [ph, pw] : [pw, ph]
  const MARGIN_MM = 12
  const tileW = paperW - 2 * MARGIN_MM
  const tileH = paperH - 2 * MARGIN_MM

  const DPI = 150
  const mmPerPx = 25.4 / DPI
  let scaleMmPerMm: number   // how many mm of pattern fit per mm of paper
  if (options.scaleMode === 'full') {
    scaleMmPerMm = 1
  } else {
    scaleMmPerMm = options.customScale   // e.g. 0.2 = 1:5
  }

  const printedW = pattern.boundingBox.width  * scaleMmPerMm  // mm on paper
  const printedH = pattern.boundingBox.height * scaleMmPerMm

  const cols = Math.max(1, Math.ceil(printedW / tileW))
  const rows = Math.max(1, Math.ceil(printedH / tileH))
  return { pages: cols * rows, cols, rows }

  void mmPerPx  // suppress unused warning
}

// ── tiled multi-page render ────────────────────────────────────────────────────
// Returns array of data URLs, one per tile page (row-major order).
// Works for scaleMode 'full', 'custom', and 'tiled'.
export function renderPatternTiled(
  pattern: FlatPattern,
  paperName: string,
  orientation: 'portrait' | 'landscape',
  options: PrintOptions,
): string[] {
  const [pw, ph] = PAPER_SIZES[paperName] ?? [210, 297]
  const [paperW, paperH] = orientation === 'landscape' ? [ph, pw] : [pw, ph]

  const DPI = 150
  const MARGIN_MM = 12
  const tileW = paperW - 2 * MARGIN_MM   // printable mm per page
  const tileH = paperH - 2 * MARGIN_MM

  const pxW   = Math.round((paperW / 25.4) * DPI)
  const pxH   = Math.round((paperH / 25.4) * DPI)
  const marginPx = Math.round((MARGIN_MM / 25.4) * DPI)

  // px per mm of pattern at the chosen scale
  const pxPerMm = options.scaleMode === 'custom'
    ? (options.customScale * DPI) / 25.4
    : DPI / 25.4   // 1:1

  // Normalise to actual outline bounds (same fix as renderPatternToDataUrl)
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
  for (const pt of pattern.outline) {
    if (pt.x < minX) minX = pt.x; if (pt.x > maxX) maxX = pt.x
    if (pt.y < minY) minY = pt.y; if (pt.y > maxY) maxY = pt.y
  }
  const patW = (maxX - minX) || 1
  const patH = (maxY - minY) || 1

  // How many mm of pattern fit in one tile
  const tilePatW = tileW / (options.scaleMode === 'custom' ? options.customScale : 1)
  const tilePatH = tileH / (options.scaleMode === 'custom' ? options.customScale : 1)

  const cols = Math.max(1, Math.ceil(patW / tilePatW))
  const rows = Math.max(1, Math.ceil(patH / tilePatH))

  // Pre-count only non-empty tiles for accurate "Page N of M" labels
  const nonEmptyTiles: { row: number; col: number }[] = []
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const originX = col * tilePatW
      const originY = row * tilePatH
      const overlapX = originX < patW && (originX + tilePatW) > 0
      const overlapY = originY < patH && (originY + tilePatH) > 0
      if (overlapX && overlapY) nonEmptyTiles.push({ row, col })
    }
  }
  const totalPages = nonEmptyTiles.length

  const pages: string[] = []

  for (const { row, col } of nonEmptyTiles) {
    {
      const canvas = document.createElement('canvas')
      canvas.width = pxW; canvas.height = pxH
      const ctx = canvas.getContext('2d')!

      // White background + outer border
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, pxW, pxH)
      ctx.strokeStyle = '#888'; ctx.lineWidth = 1.5
      ctx.strokeRect(3, 3, pxW - 6, pxH - 6)

      // Pattern origin offset for this tile (in pattern mm)
      const originX = col * tilePatW
      const originY = row * tilePatH

      // Map pattern coords → canvas px (normalised to minX/maxY, Y-flipped)
      function cx(x: number) { return marginPx + ((x - minX) - originX) * pxPerMm }
      function cy(y: number) { return marginPx + ((maxY - y) - originY) * pxPerMm }

      // Clip to printable area
      ctx.save()
      ctx.beginPath()
      ctx.rect(marginPx, marginPx, pxW - 2 * marginPx, pxH - 2 * marginPx)
      ctx.clip()

      // Pattern fill
      ctx.beginPath()
      ctx.moveTo(cx(pattern.outline[0].x), cy(pattern.outline[0].y))
      for (const pt of pattern.outline.slice(1)) ctx.lineTo(cx(pt.x), cy(pt.y))
      ctx.closePath()
      ctx.fillStyle = 'rgba(200,220,255,0.18)'; ctx.fill()

      // Pattern outline
      ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5; ctx.setLineDash([])
      ctx.beginPath()
      ctx.moveTo(cx(pattern.outline[0].x), cy(pattern.outline[0].y))
      for (const pt of pattern.outline.slice(1)) ctx.lineTo(cx(pt.x), cy(pt.y))
      ctx.closePath()
      ctx.stroke()

      // Fold lines
      if (options.showFoldLines) {
        ctx.strokeStyle = '#1d4ed8'; ctx.lineWidth = 0.8; ctx.setLineDash([5, 3])
        for (const [a, b] of pattern.foldLines) {
          ctx.beginPath(); ctx.moveTo(cx(a.x), cy(a.y)); ctx.lineTo(cx(b.x), cy(b.y)); ctx.stroke()
        }
        ctx.setLineDash([])
      }

      // Seam line
      if (options.showSeamLine && pattern.seamLine) {
        const [a, b] = pattern.seamLine
        ctx.strokeStyle = '#b45309'; ctx.lineWidth = 0.9; ctx.setLineDash([8, 4])
        ctx.beginPath(); ctx.moveTo(cx(a.x), cy(a.y)); ctx.lineTo(cx(b.x), cy(b.y)); ctx.stroke()
        ctx.setLineDash([])
      }

      ctx.restore()

      // ── Alignment / registration marks at all 4 corners ──────────────────
      // These are small crosshairs that help align pages when taping together.
      const MARK = 10
      ctx.strokeStyle = '#555'; ctx.lineWidth = 0.5
      const corners = [
        [marginPx, marginPx],
        [pxW - marginPx, marginPx],
        [marginPx, pxH - marginPx],
        [pxW - marginPx, pxH - marginPx],
      ] as const
      for (const [cx2, cy2] of corners) {
        ctx.beginPath(); ctx.moveTo(cx2 - MARK, cy2); ctx.lineTo(cx2 + MARK, cy2); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(cx2, cy2 - MARK); ctx.lineTo(cx2, cy2 + MARK); ctx.stroke()
      }

      // ── Page label (bottom-right) ─────────────────────────────────────────
      const pageNum = pages.length + 1   // sequential across non-empty tiles only
      const scaleLabel = options.scaleMode === 'custom'
        ? `1:${Math.round(1 / options.customScale)}`
        : '1:1'
      ctx.fillStyle = '#666'; ctx.font = '8px Arial'; ctx.textAlign = 'right'
      ctx.fillText(
        `${options.shapeName}  ·  ${scaleLabel}  ·  Page ${pageNum} of ${totalPages}  [${String.fromCharCode(65 + col)}${row + 1}]`,
        pxW - 6, pxH - 5
      )

      // ── Grid reference (top-left corner) ──────────────────────────────────
      ctx.fillStyle = '#aaa'; ctx.font = '7px Arial'; ctx.textAlign = 'left'
      ctx.fillText(`[${String.fromCharCode(65 + col)}${row + 1}]`, 6, 13)

      pages.push(canvas.toDataURL('image/png'))
    }
  }
  return pages
}
