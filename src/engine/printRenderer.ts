import type { FlatPattern } from '../types/shapes'

export interface PrintOptions {
  showFoldLines: boolean
  showSeamLine: boolean
  showGrid: boolean
  showStamp: boolean
  shapeName: string
  params: Record<string, unknown>
}

const PAPER_SIZES: Record<string, [number, number]> = {
  A4:      [210, 297],
  A3:      [297, 420],
  A2:      [420, 594],
  A1:      [594, 841],
  Letter:  [216, 279],
  Tabloid: [279, 432],
}

export function getPaperSizes() {
  return Object.keys(PAPER_SIZES)
}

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

  // White background + border
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, pxW, pxH)
  ctx.strokeStyle = '#cccccc'
  ctx.lineWidth = 1
  ctx.strokeRect(1, 1, pxW - 2, pxH - 2)

  if (!pattern.outline.length) return canvas.toDataURL()

  const margin = pxW * 0.06
  const stampHeight = options.showStamp ? 60 : 0
  const availW = pxW - 2 * margin
  const availH = pxH - 2 * margin - stampHeight

  const scaleX = availW / (pattern.boundingBox.width || 1)
  const scaleY = availH / (pattern.boundingBox.height || 1)
  const scale = Math.min(scaleX, scaleY)

  const drawW = pattern.boundingBox.width * scale
  const drawH = pattern.boundingBox.height * scale
  const offsetX = margin + (availW - drawW) / 2
  const offsetY = margin + (availH - drawH) / 2

  function cx(x: number) { return offsetX + x * scale }
  function cy(y: number) { return offsetY + y * scale }

  // Grid
  if (options.showGrid) {
    ctx.lineWidth = 0.4
    const gridPx = 10 * scale
    for (let x = offsetX % gridPx; x < pxW; x += gridPx) {
      ctx.strokeStyle = (Math.round((x - offsetX) / gridPx) % 10 === 0)
        ? 'rgba(0,0,0,0.12)' : 'rgba(0,0,0,0.05)'
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, pxH); ctx.stroke()
    }
    for (let y = offsetY % gridPx; y < pxH; y += gridPx) {
      ctx.strokeStyle = (Math.round((y - offsetY) / gridPx) % 10 === 0)
        ? 'rgba(0,0,0,0.12)' : 'rgba(0,0,0,0.05)'
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(pxW, y); ctx.stroke()
    }
  }

  // Outline fill
  ctx.beginPath()
  ctx.moveTo(cx(pattern.outline[0].x), cy(pattern.outline[0].y))
  for (const pt of pattern.outline.slice(1)) ctx.lineTo(cx(pt.x), cy(pt.y))
  ctx.closePath()
  ctx.fillStyle = 'rgba(200,220,255,0.25)'
  ctx.fill()
  ctx.strokeStyle = '#111111'
  ctx.lineWidth = 1.5
  ctx.setLineDash([])
  ctx.stroke()

  // Fold lines
  if (options.showFoldLines) {
    ctx.strokeStyle = '#2563eb'
    ctx.lineWidth = 1
    ctx.setLineDash([6, 4])
    for (const [a, b] of pattern.foldLines) {
      ctx.beginPath()
      ctx.moveTo(cx(a.x), cy(a.y))
      ctx.lineTo(cx(b.x), cy(b.y))
      ctx.stroke()
    }
    ctx.setLineDash([])
  }

  // Seam line
  if (options.showSeamLine && pattern.seamLine) {
    const [a, b] = pattern.seamLine
    ctx.strokeStyle = '#d97706'
    ctx.lineWidth = 1
    ctx.setLineDash([8, 4])
    ctx.beginPath()
    ctx.moveTo(cx(a.x), cy(a.y))
    ctx.lineTo(cx(b.x), cy(b.y))
    ctx.stroke()
    ctx.setLineDash([])
  }

  // Stamp block
  if (options.showStamp) {
    const stampY = pxH - margin - stampHeight + 10
    ctx.strokeStyle = '#aaaaaa'
    ctx.lineWidth = 0.5
    ctx.strokeRect(margin, stampY - 4, pxW - 2 * margin, stampHeight)

    ctx.fillStyle = '#111111'
    ctx.font = `bold ${Math.round(DPI * 0.1)}px Arial`
    ctx.fillText(options.shapeName, margin + 8, stampY + 14)

    ctx.font = `${Math.round(DPI * 0.08)}px Arial`
    ctx.fillStyle = '#555555'
    const paramStr = Object.entries(options.params)
      .filter(([k]) => k !== 'shapeType' && k !== 'thickness')
      .slice(0, 5)
      .map(([k, v]) => `${k}: ${v}`)
      .join('  |  ')
    ctx.fillText(paramStr, margin + 8, stampY + 30)

    const dateStr = new Date().toLocaleDateString()
    ctx.textAlign = 'right'
    ctx.fillText(`PnS Web  ·  ${dateStr}`, pxW - margin - 8, stampY + 14)
    ctx.textAlign = 'left'

    ctx.fillStyle = '#111111'
    ctx.font = `${Math.round(DPI * 0.075)}px Arial`
    ctx.fillText(
      `Flat area: ${(pattern.boundingBox.width * pattern.boundingBox.height / 1e6).toFixed(4)} m²  ·  ` +
      `Bounding: ${pattern.boundingBox.width.toFixed(0)} × ${pattern.boundingBox.height.toFixed(0)} mm`,
      margin + 8,
      stampY + 48,
    )
  }

  return canvas.toDataURL('image/png')
}
