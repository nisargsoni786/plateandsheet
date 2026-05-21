import { useState, useMemo, useEffect } from 'react'
import type { ShapeDefinition, ShapeParams, AppState } from './types/shapes'
import { computeFlatPattern, computeWireframe } from './engine'
import { downloadDXF } from './engine/dxf'
import ShapePicker from './components/ShapePicker/ShapePicker'
import Workspace from './components/Workspace/Workspace'
import PropertiesPanel from './components/PropertiesPanel/PropertiesPanel'
import Toolbar from './components/Toolbar/Toolbar'
import SettingsDialog from './components/Settings/SettingsDialog'
import PrintDialog from './components/Print/PrintDialog'

export default function App() {
  const [screen, setScreen] = useState<'picker' | 'workspace'>('picker')
  const [appState, setAppState] = useState<AppState>({
    selectedShape: null,
    params: null,
    units: 'mm',
    activeView: '3d',
    activeTab: 'general',
  })
  const [showGrid, setShowGrid] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showPrint, setShowPrint] = useState(false)

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      switch (e.key) {
        case 'F':
        case 'f': setAppState(s => ({ ...s, activeView: 'flat' })); break
        case 'D':
        case 'd': setAppState(s => ({ ...s, activeView: '3d' })); break
        case 'g':
        case 'G': setShowGrid(s => !s); break
        case 'Escape': setShowSettings(false); setShowPrint(false); break
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function handleSelectShape(shape: ShapeDefinition) {
    setAppState(s => ({
      ...s,
      selectedShape: shape,
      params: { ...shape.defaultParams },
      activeView: '3d',
      activeTab: 'general',
    }))
    setScreen('workspace')
  }

  function handleParamChange(key: string, value: number) {
    setAppState(s => ({
      ...s,
      params: s.params ? { ...s.params, [key]: value } : null,
    }))
  }

  const wireframe = useMemo(
    () => appState.params ? computeWireframe(appState.params) : { edges: [] },
    [appState.params],
  )

  const flatPattern = useMemo(
    () => appState.params
      ? computeFlatPattern(appState.params)
      : { outline: [], foldLines: [], seamLine: null, boundingBox: { width: 0, height: 0 } },
    [appState.params],
  )

  if (screen === 'picker') {
    return (
      <div className="h-screen flex flex-col">
        <ShapePicker onSelect={handleSelectShape} />
      </div>
    )
  }

  const { selectedShape, params, activeView, activeTab } = appState
  if (!selectedShape || !params) return null

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <Toolbar
        shape={selectedShape}
        onChangeShape={() => setScreen('picker')}
        onExportDXF={() => downloadDXF(flatPattern, selectedShape.name)}
        onPrint={() => setShowPrint(true)}
        onOpenSettings={() => setShowSettings(true)}
        activeView={activeView}
        onToggleView={() => setAppState(s => ({ ...s, activeView: s.activeView === '3d' ? 'flat' : '3d' }))}
        showGrid={showGrid}
        onToggleGrid={() => setShowGrid(s => !s)}
      />

      <div className="flex flex-1 overflow-hidden">
        <PropertiesPanel
          shape={selectedShape}
          params={params}
          pattern={flatPattern}
          activeTab={activeTab}
          onTabChange={tab => setAppState(s => ({ ...s, activeTab: tab }))}
          onParamChange={handleParamChange}
        />
        <div className="flex-1 overflow-hidden">
          <Workspace
            activeView={activeView}
            model={wireframe}
            pattern={flatPattern}
            onToggleView={() => setAppState(s => ({ ...s, activeView: s.activeView === '3d' ? 'flat' : '3d' }))}
            showGrid={showGrid}
          />
        </div>
      </div>

      {showSettings && <SettingsDialog onClose={() => setShowSettings(false)} />}
      {showPrint && (
        <PrintDialog
          pattern={flatPattern}
          shapeName={selectedShape.name}
          params={params}
          onClose={() => setShowPrint(false)}
        />
      )}
    </div>
  )
}
