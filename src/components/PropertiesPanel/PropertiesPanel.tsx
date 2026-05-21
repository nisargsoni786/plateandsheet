import { useState } from 'react'
import type { ShapeDefinition, ShapeParams, AppState, FlatPattern } from '../../types/shapes'
import { computePatternStats } from '../../engine/patternStats'
import { DEFAULT_MATERIALS } from '../../data/materials'
import { useSettings } from '../../context/SettingsContext'

interface Props {
  shape: ShapeDefinition
  params: ShapeParams
  pattern: FlatPattern
  activeTab: AppState['activeTab']
  onTabChange: (tab: AppState['activeTab']) => void
  onParamChange: (key: string, value: number) => void
}

const TABS: { id: AppState['activeTab']; label: string }[] = [
  { id: 'general', label: 'General' },
  { id: 'special', label: 'Special' },
  { id: 'output', label: 'Output' },
]

const SPECIAL_PARAMS = ['thickness', 'gores']

function classifyParam(key: string): AppState['activeTab'] {
  if (SPECIAL_PARAMS.includes(key)) return 'special'
  return 'general'
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-1.5 border-b border-border/50 last:border-0">
      <span className="text-[11px] text-text-muted">{label}</span>
      <span className="text-[11px] font-mono text-text-secondary">{value}</span>
    </div>
  )
}

export default function PropertiesPanel({ shape, params, pattern, activeTab, onTabChange, onParamChange }: Props) {
  const { settings } = useSettings()
  const units = settings.units
  const [materialId, setMaterialId] = useState('mild-steel')
  const [joinType, setJoinType] = useState<'butt' | 'lap' | 'flanged'>('butt')
  const [lapOverlap, setLapOverlap] = useState(10)
  const [lapSide, setLapSide] = useState<'left' | 'right' | 'split'>('left')
  const [flangeWidth, setFlangeWidth] = useState(15)

  const allEntries = Object.entries(params as unknown as Record<string, unknown>)
  const tabEntries = allEntries.filter(([k]) => k !== 'shapeType' && classifyParam(k) === activeTab)
  const stats = computePatternStats(pattern)

  const material = DEFAULT_MATERIALS.find(m => m.id === materialId) ?? DEFAULT_MATERIALS[0]
  const thickness = ((params as unknown as Record<string, unknown>).thickness as number) ?? 1
  const massKg = stats ? (stats.area * thickness * material.density) / 1e9 : null
  const costUsd = massKg !== null && material.pricePerKg > 0 ? massKg * material.pricePerKg : null

  const inputCls =
    'w-full bg-surface-3 border border-border rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-accent/60 focus:ring-1 focus:ring-accent/30 transition-colors'
  const selectCls =
    'w-full bg-surface-3 border border-border rounded-lg px-2 py-2 text-xs text-text-primary focus:outline-none focus:border-accent/60'

  function renderParamField(key: string, val: unknown) {
    const label = shape.paramLabels[key] ?? key
    const rawUnit = shape.paramUnits[key] ?? ''
    // Determine display unit — convert 'mm' to 'in' when user switches units
    const displayUnit = rawUnit === 'mm' && units === 'in' ? 'in' : rawUnit
    const isMmParam = rawUnit === 'mm'

    if (typeof val === 'string') {
      return (
        <div key={key}>
          <label className="block text-[11px] text-text-muted mb-1.5">{label}</label>
          <div className="bg-surface-3 border border-border rounded-lg px-3 py-2 text-sm text-text-primary">{val}</div>
        </div>
      )
    }

    // Convert stored mm value to display value
    const mmValue = val as number
    const displayValue = isMmParam && units === 'in'
      ? parseFloat((mmValue / 25.4).toFixed(3))
      : mmValue

    return (
      <div key={key}>
        <label className="block text-[11px] text-text-muted mb-1.5">
          {label}
          {displayUnit && <span className="text-text-muted/60 ml-1">({displayUnit})</span>}
        </label>
        <div className="relative">
          <input
            type="number"
            value={displayValue}
            min={0}
            step={displayUnit === '°' ? 1 : isMmParam && units === 'in' ? 0.001 : 0.5}
            onChange={e => {
              const parsed = parseFloat(e.target.value) || 0
              // Convert back to mm when storing
              const storeValue = isMmParam && units === 'in' ? parsed * 25.4 : parsed
              onParamChange(key, storeValue)
            }}
            className={inputCls}
          />
          {displayUnit && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted pointer-events-none">
              {displayUnit}
            </span>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-surface-1 border-r border-border w-64">

      {/* Shape name */}
      <div className="px-4 py-3 border-b border-border">
        <p className="text-[10px] text-text-muted uppercase tracking-widest">Shape</p>
        <h2 className="text-sm font-semibold text-text-primary mt-0.5 leading-tight">{shape.name}</h2>
        <p className="text-[10px] text-text-muted mt-1">{shape.category} · {shape.subcategory}</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex-1 py-2 text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-accent border-b-2 border-accent bg-accent/5'
                : 'text-text-muted hover:text-text-secondary'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-4">

        {/* ── OUTPUT TAB ─────────────────────────────── */}
        {activeTab === 'output' && (
          <div className="space-y-4">
            <p className="text-[10px] text-text-muted uppercase tracking-widest">Pattern Statistics</p>
            {stats ? (() => {
              // Unit conversion helpers
              const isIn = units === 'in'
              const fmtLen = (mm: number) => isIn
                ? `${(mm / 25.4).toFixed(3)} in`
                : `${mm.toFixed(1)} mm`
              const fmtArea = (mm2: number) => isIn
                ? `${(mm2 / 645.16).toFixed(4)} in²`
                : `${mm2.toFixed(0)} mm²`
              return (
                <div>
                  <StatRow label="Flat Area (m²)" value={`${(stats.area / 1e6).toFixed(4)} m²`} />
                  <StatRow label="Flat Area" value={fmtArea(stats.area)} />
                  <StatRow label="Perimeter" value={fmtLen(stats.perimeter)} />
                  <StatRow label="Bounding W" value={fmtLen(stats.boundingWidth)} />
                  <StatRow label="Bounding H" value={fmtLen(stats.boundingHeight)} />
                </div>
              )
            })() : (
              <p className="text-xs text-text-muted">No pattern computed yet.</p>
            )}

            {stats && (
              <>
                <p className="text-[10px] text-text-muted uppercase tracking-widest pt-1">Min. Sheet Size</p>
                <div className="bg-surface-3 rounded-lg p-3 text-center">
                  <span className="text-sm font-mono text-text-primary">
                    {units === 'in'
                      ? `${(stats.sheetWidth / 25.4).toFixed(2)} × ${(stats.sheetHeight / 25.4).toFixed(2)} in`
                      : `${stats.sheetWidth} × ${stats.sheetHeight} mm`}
                  </span>
                  <p className="text-[10px] text-text-muted mt-1">Smallest standard sheet that fits</p>
                </div>
              </>
            )}

            {/* Material / Mass / Cost */}
            <div className="pt-2 border-t border-border/50">
              <p className="text-[10px] text-text-muted uppercase tracking-widest mb-2">Material</p>
              <select
                value={materialId}
                onChange={e => setMaterialId(e.target.value)}
                className={selectCls}
              >
                {DEFAULT_MATERIALS.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
              <p className="text-[10px] text-text-muted mt-1 mb-2">
                ρ = {material.density.toLocaleString()} kg/m³ · t = {thickness} mm
              </p>
              {stats && (
                <div>
                  <StatRow label="Mass" value={massKg !== null ? `${massKg.toFixed(3)} kg` : '—'} />
                  <StatRow label="Est. Cost" value={costUsd !== null ? `$${costUsd.toFixed(2)}` : '—'} />
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── SPECIAL TAB ────────────────────────────── */}
        {activeTab === 'special' && (
          <div className="space-y-4">
            {/* Join type section */}
            <div className="pb-4 border-b border-border/50">
              <p className="text-[10px] text-text-muted uppercase tracking-widest mb-3">Join Type</p>

              <div className="mb-3">
                <label className="block text-[11px] text-text-muted mb-1.5">Type</label>
                <select
                  value={joinType}
                  onChange={e => setJoinType(e.target.value as typeof joinType)}
                  className={selectCls}
                >
                  <option value="butt">Butt (no overlap)</option>
                  <option value="lap">Lap (overlap)</option>
                  <option value="flanged">Flanged</option>
                </select>
              </div>

              {joinType === 'butt' && (
                <p className="text-[10px] text-text-muted leading-relaxed">
                  Pattern edges meet flush — no extra material. Weld or rivet at seam.
                </p>
              )}

              {joinType === 'lap' && (
                <>
                  <div className="mb-3">
                    <label className="block text-[11px] text-text-muted mb-1.5">Overlap (mm)</label>
                    <div className="relative">
                      <input
                        type="number"
                        value={lapOverlap}
                        min={0}
                        step={1}
                        onChange={e => setLapOverlap(parseFloat(e.target.value) || 0)}
                        className={inputCls}
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted pointer-events-none">mm</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[11px] text-text-muted mb-1.5">Lap Side</label>
                    <select
                      value={lapSide}
                      onChange={e => setLapSide(e.target.value as typeof lapSide)}
                      className={selectCls}
                    >
                      <option value="left">Left / Inside edge</option>
                      <option value="right">Right / Outside edge</option>
                      <option value="split">Split (both sides)</option>
                    </select>
                  </div>
                </>
              )}

              {joinType === 'flanged' && (
                <div>
                  <label className="block text-[11px] text-text-muted mb-1.5">Flange Width (mm)</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={flangeWidth}
                      min={0}
                      step={1}
                      onChange={e => setFlangeWidth(parseFloat(e.target.value) || 0)}
                      className={inputCls}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted pointer-events-none">mm</span>
                  </div>
                  <p className="text-[10px] text-text-muted mt-1.5 leading-relaxed">
                    Adds a {flangeWidth} mm fold-over tab at the seam edge.
                  </p>
                </div>
              )}
            </div>

            {/* Thickness + gores params */}
            {tabEntries.length > 0 && (
              <>
                <p className="text-[10px] text-text-muted uppercase tracking-widest">Material & Form</p>
                {tabEntries.map(([key, val]) => renderParamField(key, val))}
              </>
            )}

            {tabEntries.length === 0 && joinType === 'butt' && (
              <p className="text-xs text-text-muted text-center py-6">No special parameters for this shape.</p>
            )}
          </div>
        )}

        {/* ── GENERAL TAB ────────────────────────────── */}
        {activeTab === 'general' && (
          tabEntries.length === 0 ? (
            <p className="text-xs text-text-muted text-center py-8">No parameters on this tab.</p>
          ) : (
            <>{tabEntries.map(([key, val]) => renderParamField(key, val))}</>
          )
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${
            shape.flattenability === 'exact' ? 'bg-emerald-400' :
            shape.flattenability === 'approximate' ? 'bg-blue-400' : 'bg-slate-400'
          }`} />
          <span className="text-[11px] text-text-muted">
            {shape.flattenability === 'exact' ? 'Exact development' :
             shape.flattenability === 'approximate' ? 'Approx (triangulation)' :
             'Multi-piece'}
          </span>
        </div>
      </div>
    </div>
  )
}
