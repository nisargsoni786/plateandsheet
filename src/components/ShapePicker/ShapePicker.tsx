import { useState, useMemo } from 'react'
import type { ShapeDefinition } from '../../types/shapes'
import { CATEGORIES, getSubcategories, getShapes } from '../../data/shapeCatalog'
import ShapeThumbnail from './ShapeThumbnail'

interface Props {
  onSelect: (shape: ShapeDefinition) => void
}

const CATEGORY_ICONS: Record<string, string> = {
  'Cones': '▽',
  'Cylinders': '⬬',
  'Elbows': '↪',
  'Transitions': '⬠',
  'Branches': '⌥',
}

const FLATTENABILITY_BADGE: Record<string, { label: string; className: string }> = {
  exact: { label: 'Exact', className: 'bg-emerald-500/20 text-emerald-400' },
  approximate: { label: 'Approx', className: 'bg-blue-500/20 text-blue-400' },
  'multi-piece': { label: 'Multi', className: 'bg-slate-500/20 text-slate-400' },
}

export default function ShapePicker({ onSelect }: Props) {
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0])
  const [activeSub, setActiveSub] = useState(() => getSubcategories(CATEGORIES[0])[0])
  const [hovered, setHovered] = useState<ShapeDefinition | null>(null)
  const [searchText, setSearchText] = useState('')

  const subcategories = getSubcategories(activeCategory)

  // All shapes across every category/subcategory for search
  const allShapes = useMemo<ShapeDefinition[]>(() => {
    const result: ShapeDefinition[] = []
    for (const cat of CATEGORIES) {
      for (const sub of getSubcategories(cat)) {
        result.push(...getShapes(cat, sub))
      }
    }
    // Deduplicate by id
    const seen = new Set<string>()
    return result.filter(s => {
      if (seen.has(s.id)) return false
      seen.add(s.id)
      return true
    })
  }, [])

  const filteredShapes = useMemo<ShapeDefinition[]>(() => {
    if (!searchText.trim()) return getShapes(activeCategory, activeSub)
    const q = searchText.toLowerCase()
    return allShapes.filter(s =>
      s.name.toLowerCase().includes(q) || s.description?.toLowerCase().includes(q)
    )
  }, [searchText, activeCategory, activeSub, allShapes])

  const preview = hovered ?? filteredShapes[0] ?? null

  function selectCategory(cat: string) {
    setActiveCategory(cat)
    const subs = getSubcategories(cat)
    setActiveSub(subs[0])
  }

  return (
    <div className="flex flex-col h-full bg-surface-1">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border">
        <h1 className="text-lg font-semibold text-text-primary">Select Shape</h1>
        <p className="text-xs text-text-muted mt-0.5">Choose a shape category to begin</p>
      </div>

      {/* 3-column layout */}
      <div className="flex flex-1 overflow-hidden">

        {/* Column 1: Categories */}
        <div className="w-52 border-r border-border overflow-y-auto scrollbar-thin py-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => selectCategory(cat)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm text-left transition-colors ${
                activeCategory === cat
                  ? 'bg-accent/10 text-accent border-r-2 border-accent'
                  : 'text-text-secondary hover:bg-surface-2 hover:text-text-primary'
              }`}
            >
              <span className="text-base w-5 text-center opacity-70">
                {CATEGORY_ICONS[cat] ?? '◈'}
              </span>
              <span className="leading-tight">{cat}</span>
            </button>
          ))}
        </div>

        {/* Column 2: Subcategories */}
        <div className="w-52 border-r border-border overflow-y-auto scrollbar-thin py-2">
          {subcategories.map(sub => (
            <button
              key={sub}
              onClick={() => setActiveSub(sub)}
              className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                activeSub === sub
                  ? 'bg-surface-3 text-text-primary'
                  : 'text-text-secondary hover:bg-surface-2 hover:text-text-primary'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        {/* Column 3: Search + Shape cards */}
        <div className="flex-1 overflow-y-auto scrollbar-thin p-4">
          {/* Search input */}
          <div className="relative mb-3">
            <input
              type="text"
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
              placeholder="Search shapes…"
              className="w-full bg-surface-3 border border-border rounded-lg px-3 py-1.5 text-sm text-text-primary placeholder-text-muted focus:outline-none focus:border-accent/60 pr-8"
            />
            {searchText && (
              <button
                onClick={() => setSearchText('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary text-sm leading-none"
              >
                ✕
              </button>
            )}
          </div>

          {/* Results label */}
          {searchText.trim() && (
            <p className="text-xs text-text-muted mb-3">
              {filteredShapes.length} result{filteredShapes.length !== 1 ? 's' : ''} for &lsquo;{searchText}&rsquo;
            </p>
          )}

          <div className="grid grid-cols-2 gap-3">
            {filteredShapes.map(shape => {
              const badge = FLATTENABILITY_BADGE[shape.flattenability]
              return (
                <button
                  key={shape.id}
                  onMouseEnter={() => setHovered(shape)}
                  onMouseLeave={() => setHovered(null)}
                  onDoubleClick={() => onSelect(shape)}
                  onClick={() => setHovered(shape)}
                  className="group relative flex flex-col items-center gap-2 p-4 rounded-xl border border-border bg-surface-2 hover:border-accent/50 hover:bg-surface-3 transition-all text-center"
                >
                  {/* Live 3D thumbnail */}
                  <div className="w-16 h-16 rounded-lg bg-surface-3 flex items-center justify-center overflow-hidden">
                    <ShapeThumbnail shape={shape} size={64} />
                  </div>
                  <span className="text-xs font-medium text-text-secondary group-hover:text-text-primary leading-tight">
                    {shape.name}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${badge.className}`}>
                    {badge.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Column 4: Preview panel */}
        <div className="w-72 border-l border-border flex flex-col bg-surface-2">
          <div className="flex-1 flex items-center justify-center p-6">
            {preview ? (
              <div className="w-40 h-40 rounded-2xl bg-surface-3 flex items-center justify-center overflow-hidden">
                <ShapeThumbnail shape={preview} size={160} />
              </div>
            ) : (
              <div className="text-text-muted text-sm text-center">Select a shape to preview</div>
            )}
          </div>

          {preview && (
            <div className="border-t border-border p-5 space-y-3">
              <div>
                <h3 className="font-semibold text-text-primary text-sm">{preview.name}</h3>
                <p className="text-xs text-text-secondary mt-1.5 leading-relaxed">{preview.description}</p>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px] text-text-muted">
                {Object.entries(preview.defaultParams).slice(0, 4).map(([key, val]) => (
                  <span key={key} className="bg-surface-3 px-2 py-0.5 rounded">
                    {preview.paramLabels[key]}: {val}{preview.paramUnits[key]}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="border-t border-border p-4 flex gap-2">
            <button
              disabled={!preview}
              onClick={() => preview && onSelect(preview)}
              className="flex-1 py-2 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors"
            >
              Continue →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
