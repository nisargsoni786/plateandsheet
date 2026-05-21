import { useState } from 'react'
import type { FlatPattern, ShapeParams } from '../../types/shapes'
import { renderPatternToDataUrl, getPaperSizes } from '../../engine/printRenderer'

interface Props {
  pattern: FlatPattern
  shapeName: string
  params: ShapeParams
  onClose: () => void
}

export default function PrintDialog({ pattern, shapeName, params, onClose }: Props) {
  const [paper, setPaper] = useState('A4')
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait')
  const [showFoldLines, setShowFoldLines] = useState(true)
  const [showSeamLine, setShowSeamLine] = useState(true)
  const [showGrid, setShowGrid] = useState(false)
  const [showStamp, setShowStamp] = useState(true)

  function handlePrint() {
    const dataUrl = renderPatternToDataUrl(
      pattern,
      paper,
      orientation,
      {
        showFoldLines,
        showSeamLine,
        showGrid,
        showStamp,
        shapeName,
        params: params as unknown as Record<string, unknown>,
      },
    )
    const win = window.open('', '_blank')
    if (!win) return
    win.document.write(
      `<html><head><title>Print — ${shapeName}</title>` +
      `<style>*{margin:0;padding:0} body{background:#fff} img{width:100%;height:auto;display:block}</style></head>` +
      `<body><img src="${dataUrl}" /></body></html>`,
    )
    win.document.close()
    win.focus()
    setTimeout(() => win.print(), 500)
  }

  const CheckRow = ({
    label,
    value,
    onChange,
  }: {
    label: string
    value: boolean
    onChange: (v: boolean) => void
  }) => (
    <label className="flex items-center gap-3 cursor-pointer group py-1">
      <input
        type="checkbox"
        checked={value}
        onChange={e => onChange(e.target.checked)}
        className="accent-accent"
      />
      <span className="text-xs text-text-secondary group-hover:text-text-primary transition-colors">
        {label}
      </span>
    </label>
  )

  return (
    <div
      className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-surface-1 border border-border rounded-2xl p-6 w-[420px] shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm font-semibold text-text-primary">Print / Export Image</h2>
          <button onClick={onClose} className="text-text-muted hover:text-text-primary text-lg leading-none">×</button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-5">
          {/* Paper size */}
          <div>
            <p className="text-[10px] text-text-muted uppercase tracking-widest mb-2">Paper Size</p>
            <select
              value={paper}
              onChange={e => setPaper(e.target.value)}
              className="w-full bg-surface-3 border border-border rounded-lg px-2 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent/60"
            >
              {getPaperSizes().map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* Orientation */}
          <div>
            <p className="text-[10px] text-text-muted uppercase tracking-widest mb-2">Orientation</p>
            <div className="flex gap-2">
              {(['portrait', 'landscape'] as const).map(o => (
                <button
                  key={o}
                  onClick={() => setOrientation(o)}
                  className={`flex-1 py-1.5 text-xs rounded-lg border transition-colors capitalize ${
                    orientation === o
                      ? 'bg-accent/20 border-accent text-accent'
                      : 'border-border text-text-muted hover:text-text-secondary hover:bg-surface-3'
                  }`}
                >
                  {o === 'portrait' ? '▯' : '▭'} {o.slice(0, 4)}.
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Options */}
        <div className="mb-5">
          <p className="text-[10px] text-text-muted uppercase tracking-widest mb-2">Include</p>
          <div className="bg-surface-2 rounded-xl px-4 py-2 space-y-0.5">
            <CheckRow label="Fold lines" value={showFoldLines} onChange={setShowFoldLines} />
            <CheckRow label="Seam line" value={showSeamLine} onChange={setShowSeamLine} />
            <CheckRow label="Background grid" value={showGrid} onChange={setShowGrid} />
            <CheckRow label="Shape info stamp" value={showStamp} onChange={setShowStamp} />
          </div>
        </div>

        {/* Pattern preview hint */}
        <p className="text-[10px] text-text-muted mb-5 leading-relaxed">
          Opens the rendered pattern in a new tab at 150 DPI. Use your browser's Print (Ctrl+P) to send to printer or save as PDF.
        </p>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-border text-sm text-text-secondary hover:text-text-primary hover:bg-surface-3 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handlePrint}
            disabled={!pattern.outline.length}
            className="px-5 py-2 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
          >
            Open Print Preview →
          </button>
        </div>
      </div>
    </div>
  )
}
