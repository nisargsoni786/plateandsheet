import { useSettings } from '../../context/SettingsContext'

interface Props {
  onClose: () => void
}

export default function SettingsDialog({ onClose }: Props) {
  const { settings, updateSettings } = useSettings()

  return (
    <div
      className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-surface-1 border border-border rounded-2xl p-6 w-96 shadow-2xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm font-semibold text-text-primary">Settings</h2>
          <button
            onClick={onClose}
            className="text-text-muted hover:text-text-primary text-lg leading-none"
          >
            ×
          </button>
        </div>

        {/* Units */}
        <section className="mb-6">
          <p className="text-[10px] text-text-muted uppercase tracking-widest mb-3">Units</p>
          <div className="space-y-2">
            {(['mm', 'in'] as const).map(u => (
              <label key={u} className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="radio"
                  name="units"
                  value={u}
                  checked={settings.units === u}
                  onChange={() => updateSettings({ units: u })}
                  className="accent-accent"
                />
                <span className="text-sm text-text-secondary group-hover:text-text-primary transition-colors">
                  {u === 'mm' ? 'mm — Millimetres' : 'in — Inches'}
                </span>
              </label>
            ))}
          </div>
        </section>

        {/* Dimension precision */}
        <section className="mb-6">
          <p className="text-[10px] text-text-muted uppercase tracking-widest mb-3">Dimension Precision</p>
          <div className="flex items-center gap-3">
            <label className="text-xs text-text-secondary">Decimal places</label>
            <select
              value={settings.dimDecimalPlaces}
              onChange={e => updateSettings({ dimDecimalPlaces: Number(e.target.value) })}
              className="bg-surface-3 border border-border rounded-lg px-2 py-1.5 text-xs text-text-primary focus:outline-none focus:border-accent/60"
            >
              {[0, 1, 2, 3].map(n => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
        </section>

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
