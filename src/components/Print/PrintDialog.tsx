import { useState, useEffect, useRef } from 'react'
import type { FlatPattern, ShapeParams } from '../../types/shapes'
import { renderPatternToDataUrl, renderPatternTiled, calcPageCount, calcFitScale, getPaperSizes, PAPER_SIZES } from '../../engine/printRenderer'
import type { PrintOptions } from '../../engine/printRenderer'

interface Props {
  pattern: FlatPattern
  shapeName: string
  params: ShapeParams
  onClose: () => void
}

type ScaleMode = 'fit' | 'full' | 'custom' | 'tiled'

export default function PrintDialog({ pattern, shapeName, params, onClose }: Props) {
  const [paper, setPaper] = useState('A4')
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait')
  const [scaleMode, setScaleMode] = useState<ScaleMode>('fit')
  const [customScale, setCustomScale] = useState(0.2)   // 1:5
  const [showFoldLines, setShowFoldLines] = useState(true)
  const [showSeamLine, setShowSeamLine] = useState(true)
  const [showDimensions, setShowDimensions] = useState(true)
  const [showGrid, setShowGrid] = useState(false)
  const [showStamp, setShowStamp] = useState(true)
  const [projectNumber, setProjectNumber] = useState('')
  const [itemNumber, setItemNumber] = useState('1')
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const previewRef = useRef<HTMLImageElement>(null)

  const buildOptions = (): PrintOptions => ({
    showFoldLines,
    showSeamLine,
    showDimensions,
    showGrid,
    showStamp,
    scaleMode,
    customScale,
    shapeName,
    projectNumber,
    itemNumber,
    params: params as unknown as Record<string, unknown>,
  })

  // Regenerate preview whenever any option changes.
  // The preview ALWAYS renders at "fit" scale so the full pattern is visible —
  // 1:1 / custom / tiled would overflow the canvas and appear blank otherwise.
  // The actual print output respects the chosen scaleMode.
  useEffect(() => {
    if (!pattern.outline.length) return
    const previewOpts: PrintOptions = { ...buildOptions(), scaleMode: 'fit' }
    const url = renderPatternToDataUrl(pattern, paper, orientation, previewOpts)
    setPreviewUrl(url)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pattern, paper, orientation, scaleMode, customScale, showFoldLines, showSeamLine, showDimensions, showGrid, showStamp, projectNumber, itemNumber])

  // Calculate page count for current settings (used in badge + button label)
  const pageInfo = calcPageCount(pattern, paper, orientation, { scaleMode, customScale })
  const needsMultiPage = pageInfo.pages > 1
  const fitScale = calcFitScale(pattern, paper, orientation, showStamp)
  const fitRatioLabel = fitScale >= 0.99 ? '1:1' : `1:${(1 / fitScale).toFixed(1)}`

  function handlePrint() {
    if (!pattern.outline.length) return
    const opts = buildOptions()

    const [pw, ph] = PAPER_SIZES[paper] ?? [210, 297]
    const [paperW, paperH] = orientation === 'landscape' ? [ph, pw] : [pw, ph]

    // Setting <img> to exact CSS mm dimensions forces browser to map canvas
    // pixels → physical mm 1:1 at print time. Combined with @page margin:0
    // this gives accurate real-world measurements.
    const pageStyle =
      `@page { size: ${paperW}mm ${paperH}mm; margin: 0; }` +
      `* { margin: 0; padding: 0; box-sizing: border-box; }` +
      `body { background: #fff; }` +
      `.page { width: ${paperW}mm; height: ${paperH}mm; overflow: hidden; }`

    // Fit → single page render.
    // Full / Custom / Tiled → always tiled so overflow automatically
    //   produces extra pages instead of clipping.
    if (scaleMode === 'fit') {
      const url = renderPatternToDataUrl(pattern, paper, orientation, opts)
      const win = window.open('', '_blank')
      if (!win) return
      win.document.write(
        `<html><head><title>Print — ${shapeName}</title><style>${pageStyle}</style></head>` +
        `<body><div class="page">` +
        `<img src="${url}" style="width:${paperW}mm;height:${paperH}mm;display:block" />` +
        `</div></body></html>`
      )
      win.document.close(); win.focus()
      setTimeout(() => win.print(), 500)
    } else {
      // full / custom / tiled — all go through tiled renderer
      const pages = renderPatternTiled(pattern, paper, orientation, opts)
      const win = window.open('', '_blank')
      if (!win) return
      const imgs = pages.map((url, i) =>
        `<div class="page" style="page-break-after:${i < pages.length - 1 ? 'always' : 'avoid'}">` +
        `<img src="${url}" style="width:${paperW}mm;height:${paperH}mm;display:block" /></div>`
      ).join('')
      win.document.write(
        `<html><head><title>Print — ${shapeName}</title><style>${pageStyle}</style></head>` +
        `<body>${imgs}</body></html>`
      )
      win.document.close(); win.focus()
      setTimeout(() => win.print(), 600)
    }
  }

  const CheckRow = ({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) => (
    <label className="flex items-center gap-3 cursor-pointer group py-1">
      <input type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} className="accent-accent" />
      <span className="text-xs text-text-secondary group-hover:text-text-primary transition-colors">{label}</span>
    </label>
  )

  const scaleModes: { id: ScaleMode; label: string; title: string }[] = [
    { id: 'fit',    label: 'Fit',    title: 'Scale to fit on one page' },
    { id: 'full',   label: '1:1',    title: 'Full scale — actual size' },
    { id: 'custom', label: 'Custom', title: 'Enter a custom scale ratio' },
    { id: 'tiled',  label: 'Tiled',  title: 'Full scale across multiple pages (tape together)' },
  ]

  // Derive paper dims for footer label
  const [_pw, _ph] = PAPER_SIZES[paper] ?? [210, 297]
  const [paperDisplayW, paperDisplayH] = orientation === 'landscape' ? [_ph, _pw] : [_pw, _ph]

  return (
    <div
      className="fixed inset-0 bg-black/70 z-[100] flex items-center justify-center p-4"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      {/* Dialog: side-by-side on wide screens, stacked on narrow */}
      <div className="bg-surface-1 border border-border rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col md:flex-row overflow-hidden">

        {/* ── Left: live preview ───────────────────────────────────────────── */}
        <div className="flex-1 min-w-[280px] bg-surface-2 flex flex-col overflow-hidden">
          {/* Preview image — fills available space */}
          <div className="flex-1 flex items-center justify-center p-5 min-h-[220px]">
            {previewUrl ? (
              <img
                ref={previewRef}
                src={previewUrl}
                alt="Print preview"
                className="max-w-full max-h-full object-contain shadow-xl border border-border/40 rounded"
              />
            ) : (
              <div className="text-text-muted text-sm">No preview</div>
            )}
          </div>

          {/* Info bar — always at bottom of preview panel, never overlaps image */}
          <div className="flex-shrink-0 px-4 pb-3 flex flex-col gap-1">
            {scaleMode !== 'fit' && (
              <div className={`text-[10px] px-3 py-1.5 rounded-lg border text-center leading-snug ${
                needsMultiPage
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                  : 'bg-green-500/15 border-green-500/40 text-green-400'
              }`}>
                {needsMultiPage
                  ? `⚠ Pattern spans ${pageInfo.pages} pages (${pageInfo.cols} col × ${pageInfo.rows} row) — print all and tape together`
                  : `✓ Fits on 1 page at ${scaleMode === 'full' ? '1:1' : `1:${Math.round(1 / customScale)}`}`
                }
              </div>
            )}
            <p className="text-[10px] text-text-muted text-center">
              Preview at fit · {paper} {paperDisplayW}×{paperDisplayH}mm · fit&nbsp;{fitRatioLabel} · print:&nbsp;{
                scaleMode === 'fit' ? fitRatioLabel :
                scaleMode === 'full' ? '1:1' :
                scaleMode === 'tiled' ? '1:1 tiled' :
                `1:${Math.round(1 / customScale)}`
              }
            </p>
          </div>
        </div>

        {/* ── Right: controls ──────────────────────────────────────────────── */}
        <div className="w-full md:w-80 flex-shrink-0 flex flex-col border-t md:border-t-0 md:border-l border-border overflow-y-auto">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="text-sm font-semibold text-text-primary">Print / Export</h2>
            <button onClick={onClose} className="text-text-muted hover:text-text-primary text-xl leading-none">×</button>
          </div>

          <div className="px-5 py-4 space-y-5 flex-1">

            {/* Paper size + orientation */}
            <div>
              <p className="text-[10px] text-text-muted uppercase tracking-widest mb-2">Paper</p>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={paper}
                  onChange={e => setPaper(e.target.value)}
                  className="bg-surface-3 border border-border rounded-lg px-2 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent/60"
                >
                  {getPaperSizes().map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <div className="flex gap-1">
                  {(['portrait', 'landscape'] as const).map(o => (
                    <button
                      key={o}
                      onClick={() => setOrientation(o)}
                      title={o}
                      className={`flex-1 py-1.5 text-xs rounded-lg border transition-colors ${
                        orientation === o
                          ? 'bg-accent/20 border-accent text-accent'
                          : 'border-border text-text-muted hover:text-text-secondary hover:bg-surface-3'
                      }`}
                    >
                      {o === 'portrait' ? '▯ Port.' : '▭ Land.'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Scale mode */}
            <div>
              <p className="text-[10px] text-text-muted uppercase tracking-widest mb-2">Scale</p>
              <div className="grid grid-cols-4 gap-1">
                {scaleModes.map(s => (
                  <button
                    key={s.id}
                    onClick={() => setScaleMode(s.id)}
                    title={s.title}
                    className={`py-1.5 text-[11px] rounded-lg border transition-colors ${
                      scaleMode === s.id
                        ? 'bg-accent/20 border-accent text-accent'
                        : 'border-border text-text-muted hover:text-text-secondary hover:bg-surface-3'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              {scaleMode === 'custom' && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xs text-text-muted">1 :</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    step={0.5}
                    value={Math.round(1 / customScale)}
                    onChange={e => setCustomScale(1 / Math.max(1, parseFloat(e.target.value) || 1))}
                    className="w-16 bg-surface-3 border border-border rounded px-2 py-1 text-xs text-text-primary focus:outline-none focus:border-accent/60"
                  />
                  <span className="text-xs text-text-muted">ratio</span>
                </div>
              )}
              {scaleMode === 'tiled' && (
                <p className="mt-1 text-[10px] text-text-muted">
                  Full scale spread across multiple pages. Tape together to make a physical template.
                </p>
              )}
              {scaleMode === 'full' && (
                <p className="mt-1 text-[10px] text-text-muted">
                  Actual size. Pattern may extend beyond paper edge if larger than sheet.
                </p>
              )}
            </div>

            {/* Content toggles */}
            <div>
              <p className="text-[10px] text-text-muted uppercase tracking-widest mb-1">Include</p>
              <div className="bg-surface-2 rounded-xl px-3 py-1">
                <CheckRow label="Fold lines" value={showFoldLines} onChange={setShowFoldLines} />
                <CheckRow label="Seam line" value={showSeamLine} onChange={setShowSeamLine} />
                <CheckRow label="Dimensions &amp; labels" value={showDimensions} onChange={setShowDimensions} />
                <CheckRow label="Background grid" value={showGrid} onChange={setShowGrid} />
                <CheckRow label="Title block / stamp" value={showStamp} onChange={setShowStamp} />
              </div>
            </div>

            {/* Stamp fields */}
            {showStamp && (
              <div>
                <p className="text-[10px] text-text-muted uppercase tracking-widest mb-2">Stamp Fields</p>
                <div className="space-y-2">
                  <div>
                    <label className="text-[10px] text-text-muted block mb-1">Project No.</label>
                    <input
                      type="text"
                      value={projectNumber}
                      onChange={e => setProjectNumber(e.target.value)}
                      placeholder="e.g. PROJ-2024-001"
                      className="w-full bg-surface-3 border border-border rounded-lg px-2 py-1.5 text-xs text-text-primary placeholder-text-muted focus:outline-none focus:border-accent/60"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-text-muted block mb-1">Item No.</label>
                    <input
                      type="text"
                      value={itemNumber}
                      onChange={e => setItemNumber(e.target.value)}
                      placeholder="e.g. 1"
                      className="w-full bg-surface-3 border border-border rounded-lg px-2 py-1.5 text-xs text-text-primary placeholder-text-muted focus:outline-none focus:border-accent/60"
                    />
                  </div>
                </div>
              </div>
            )}

          </div>

          {/* Footer buttons */}
          <div className="px-5 py-4 border-t border-border space-y-2">
            <button
              onClick={handlePrint}
              disabled={!pattern.outline.length}
              className="w-full py-2 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
            >
              {needsMultiPage
                ? `🖨 Print (${pageInfo.pages} pages)`
                : '🖨 Open Print Preview'
              }
            </button>
            <button
              onClick={onClose}
              className="w-full py-1.5 rounded-lg border border-border text-xs text-text-secondary hover:text-text-primary hover:bg-surface-3 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
