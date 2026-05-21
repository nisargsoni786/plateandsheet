import { createContext, useContext, useState, type ReactNode } from 'react'

export type Units = 'mm' | 'in'

export interface AppSettings {
  units: Units
  dimDecimalPlaces: number
  autoGrid: boolean
}

const DEFAULTS: AppSettings = {
  units: 'mm',
  dimDecimalPlaces: 1,
  autoGrid: false,
}

const SettingsContext = createContext<{
  settings: AppSettings
  updateSettings: (patch: Partial<AppSettings>) => void
}>({ settings: DEFAULTS, updateSettings: () => {} })

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULTS)
  function updateSettings(patch: Partial<AppSettings>) {
    setSettings(s => ({ ...s, ...patch }))
  }
  return (
    <SettingsContext.Provider value={{ settings, updateSettings }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  return useContext(SettingsContext)
}
