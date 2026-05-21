import { useState, useEffect, useRef } from 'react'
import type { ShapeDefinition } from '../../types/shapes'

interface Props {
  shape: ShapeDefinition
  onChangeShape: () => void
  onExportDXF: () => void
  onPrint: () => void
  onOpenSettings: () => void
  activeView: '3d' | 'flat'
  onToggleView: () => void
  showGrid: boolean
  onToggleGrid: () => void
}

type MenuName = 'file' | 'view' | 'help' | null

export default function Toolbar({
  shape,
  onChangeShape,
  onExportDXF,
  onPrint,
  onOpenSettings,
  activeView,
  onToggleView,
  showGrid,
  onToggleGrid,
}: Props) {
  const [openMenu, setOpenMenu] = useState<MenuName>(null)
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function toggleMenu(name: MenuName) {
    setOpenMenu(prev => (prev === name ? null : name))
  }

  function closeAndRun(fn: () => void) {
    setOpenMenu(null)
    fn()
  }

  const checkmark = (active: boolean) => (
    <span className={`w-4 inline-block text-center ${active ? 'text-accent' : ''}`}>
      {active ? '✓' : ''}
    </span>
  )

  return (
    <div
      ref={barRef}
      className="flex items-center h-10 px-3 bg-surface-1 border-b border-border select-none relative z-50"
    >
      {/* Brand */}
      <span className="text-sm font-bold text-accent mr-3">PnS Web</span>

      <div className="w-px h-5 bg-border mr-2" />

      {/* File menu */}
      <div className="relative">
        <button
          onClick={() => toggleMenu('file')}
          className={`px-3 py-1 text-xs rounded transition-colors ${
            openMenu === 'file'
              ? 'bg-surface-3 text-text-primary'
              : 'text-text-secondary hover:text-text-primary hover:bg-surface-3'
          }`}
        >
          File ▾
        </button>
        {openMenu === 'file' && (
          <div className="absolute top-full left-0 mt-0.5 bg-surface-2 border border-border rounded-lg shadow-xl min-w-40 z-50 py-1">
            <button
              onClick={() => closeAndRun(onChangeShape)}
              className="w-full text-left px-4 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-3"
            >
              Change Shape
            </button>
            <div className="h-px bg-border mx-2 my-1" />
            <button
              onClick={() => closeAndRun(onExportDXF)}
              className="w-full text-left px-4 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-3"
            >
              Export DXF
            </button>
            <button
              onClick={() => closeAndRun(onPrint)}
              className="w-full text-left px-4 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-3"
            >
              Print…
            </button>
          </div>
        )}
      </div>

      {/* View menu */}
      <div className="relative">
        <button
          onClick={() => toggleMenu('view')}
          className={`px-3 py-1 text-xs rounded transition-colors ${
            openMenu === 'view'
              ? 'bg-surface-3 text-text-primary'
              : 'text-text-secondary hover:text-text-primary hover:bg-surface-3'
          }`}
        >
          View ▾
        </button>
        {openMenu === 'view' && (
          <div className="absolute top-full left-0 mt-0.5 bg-surface-2 border border-border rounded-lg shadow-xl min-w-40 z-50 py-1">
            <button
              onClick={() => { if (activeView !== '3d') { onToggleView() } setOpenMenu(null) }}
              className="w-full text-left flex items-center gap-1 px-4 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-3"
            >
              {checkmark(activeView === '3d')} 3D Model
            </button>
            <button
              onClick={() => { if (activeView !== 'flat') { onToggleView() } setOpenMenu(null) }}
              className="w-full text-left flex items-center gap-1 px-4 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-3"
            >
              {checkmark(activeView === 'flat')} Flat Pattern
            </button>
            <div className="h-px bg-border mx-2 my-1" />
            <button
              onClick={() => closeAndRun(onToggleGrid)}
              className="w-full text-left flex items-center gap-1 px-4 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-3"
            >
              {checkmark(showGrid)} Toggle Grid
            </button>
          </div>
        )}
      </div>

      {/* Help menu */}
      <div className="relative">
        <button
          onClick={() => toggleMenu('help')}
          className={`px-3 py-1 text-xs rounded transition-colors ${
            openMenu === 'help'
              ? 'bg-surface-3 text-text-primary'
              : 'text-text-secondary hover:text-text-primary hover:bg-surface-3'
          }`}
        >
          Help ▾
        </button>
        {openMenu === 'help' && (
          <div className="absolute top-full left-0 mt-0.5 bg-surface-2 border border-border rounded-lg shadow-xl min-w-44 z-50 py-1">
            <button
              onClick={() => {
                setOpenMenu(null)
                window.alert('PnS Web — Flat Pattern Development\nv1.0.0\nBuilt with React + Three.js')
              }}
              className="w-full text-left px-4 py-2 text-xs text-text-secondary hover:text-text-primary hover:bg-surface-3"
            >
              About PnS Web
            </button>
          </div>
        )}
      </div>

      <div className="flex-1" />

      {/* Settings button */}
      <button
        onClick={onOpenSettings}
        title="Settings"
        className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-3 transition-colors mr-1"
      >
        ⚙
      </button>

      {/* Shape chip */}
      <button
        onClick={onChangeShape}
        className="flex items-center gap-2 px-3 py-1 rounded-lg text-xs text-text-secondary hover:text-text-primary hover:bg-surface-3 border border-border transition-colors mr-2"
      >
        <span>◈</span>
        <span>{shape.name}</span>
        <span className="text-text-muted">▾</span>
      </button>

      {/* Export DXF */}
      <button
        onClick={onExportDXF}
        className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium text-accent border border-accent/30 hover:bg-accent/10 transition-colors"
      >
        Export DXF
      </button>
    </div>
  )
}
