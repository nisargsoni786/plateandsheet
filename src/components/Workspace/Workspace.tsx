import { useState, useRef } from 'react'
import type { WireframeModel, FlatPattern } from '../../types/shapes'
import ThreeView, { type ThreeViewHandle } from './ThreeView'
import FlatPatternView from './FlatPatternView'

interface Props {
  activeView: '3d' | 'flat'
  model: WireframeModel
  pattern: FlatPattern
  onToggleView: () => void
  showGrid: boolean
}

export default function Workspace({ activeView, model, pattern, onToggleView, showGrid }: Props) {
  const [flatZoom, setFlatZoom] = useState(1.0)
  const threeRef = useRef<ThreeViewHandle>(null)

  const presets: { key: 'iso' | 'top' | 'front' | 'side'; label: string }[] = [
    { key: 'iso',   label: 'Iso' },
    { key: 'top',   label: 'Top' },
    { key: 'front', label: 'Front' },
    { key: 'side',  label: 'Side' },
  ]

  return (
    <div className="flex flex-col h-full bg-surface">

      {/* View toggle bar */}
      <div className="flex items-center gap-2 px-4 py-2 border-b border-border bg-surface-1 flex-wrap">
        {/* 3D / Flat toggle */}
        <div className="flex rounded-lg overflow-hidden border border-border">
          <button
            onClick={() => activeView !== '3d' && onToggleView()}
            className={`px-4 py-1.5 text-xs font-medium transition-colors ${
              activeView === '3d'
                ? 'bg-accent text-white'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-3'
            }`}
          >
            3D Model
          </button>
          <button
            onClick={() => activeView !== 'flat' && onToggleView()}
            className={`px-4 py-1.5 text-xs font-medium transition-colors ${
              activeView === 'flat'
                ? 'bg-accent text-white'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface-3'
            }`}
          >
            Flat Pattern
          </button>
        </div>

        {/* ── 3D controls ── */}
        {activeView === '3d' && (
          <>
            <span className="text-xs text-text-muted ml-1 hidden sm:block">Drag · Scroll · Right-drag pan</span>
            <div className="flex items-center gap-1 ml-auto">
              {presets.map(p => (
                <button
                  key={p.key}
                  onClick={() => threeRef.current?.setPreset(p.key)}
                  title={`${p.label} view`}
                  className="px-2.5 py-1 rounded text-xs text-text-muted hover:text-text-primary hover:bg-surface-3 border border-border transition-colors"
                >
                  {p.label}
                </button>
              ))}
              <button
                onClick={() => threeRef.current?.fitToModel()}
                title="Fit to model"
                className="px-2.5 py-1 rounded text-xs text-text-muted hover:text-text-primary hover:bg-surface-3 border border-border transition-colors ml-1"
              >
                ⊡ Fit
              </button>
              <button
                onClick={() => threeRef.current?.resetView()}
                title="Reset view"
                className="px-2.5 py-1 rounded text-xs text-text-muted hover:text-text-primary hover:bg-surface-3 border border-border transition-colors"
              >
                ⟳ Reset
              </button>
            </div>
          </>
        )}

        {/* ── Flat pattern controls ── */}
        {activeView === 'flat' && (
          <>
            <div className="flex items-center gap-3 ml-2">
              <span className="flex items-center gap-1.5 text-xs text-text-muted">
                <span className="w-4 border-t border-text-primary" /> Outline
              </span>
              <span className="flex items-center gap-1.5 text-xs text-text-muted">
                <span className="w-4 border-t border-blue-400 border-dashed" /> Fold
              </span>
              <span className="flex items-center gap-1.5 text-xs text-text-muted">
                <span className="w-4 border-t border-amber-400 border-dashed" /> Seam
              </span>
            </div>

            <div className="flex items-center gap-1 ml-auto">
              <button
                onClick={() => setFlatZoom(z => Math.max(0.2, parseFloat((z - 0.2).toFixed(2))))}
                className="w-7 h-7 flex items-center justify-center rounded text-sm text-text-secondary hover:text-text-primary hover:bg-surface-3 border border-border"
              >
                −
              </button>
              <span className="font-mono text-xs text-text-muted min-w-[42px] text-center select-none">
                {Math.round(flatZoom * 100)}%
              </span>
              <button
                onClick={() => setFlatZoom(z => Math.min(5, parseFloat((z + 0.2).toFixed(2))))}
                className="w-7 h-7 flex items-center justify-center rounded text-sm text-text-secondary hover:text-text-primary hover:bg-surface-3 border border-border"
              >
                +
              </button>
              <button
                onClick={() => setFlatZoom(1.0)}
                className="px-2.5 h-7 flex items-center justify-center rounded text-xs text-text-secondary hover:text-text-primary hover:bg-surface-3 border border-border ml-1"
              >
                ⊡ Fit
              </button>
            </div>
          </>
        )}
      </div>

      {/* View content */}
      <div className="flex-1 overflow-hidden">
        {activeView === '3d' ? (
          <ThreeView ref={threeRef} model={model} />
        ) : (
          <FlatPatternView pattern={pattern} zoom={flatZoom} showGrid={showGrid} />
        )}
      </div>
    </div>
  )
}
