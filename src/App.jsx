import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import './App.css'
import FleetControls from './components/FleetControls/FleetControls'
import VehicleDetailPanel from './components/VehicleDetailPanel/VehicleDetailPanel'
import VirtualVehicleList from './components/VirtualVehicleList/VirtualVehicleList'
import useUrlFilters from './hooks/useUrlFilters'
import useVehicleStream from './hooks/useVehicleStream'
import { filterAndSortVehicles } from './utils/vehicleFilters'

export default function App() {
  const [vehicles, setVehicles] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [streamEnabled, setStreamEnabled] = useState(true)
  const [lastTickTime, setLastTickTime] = useState('')
  const [error, setError] = useState('')

  const lastRowTriggerRef = useRef(null)
  const { filters, updateFilter, toggleSortDir, resetFilters } = useUrlFilters()

  const fetchVehicles = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/vehicles')
      if (!response.ok) {
        throw new Error('Could not reach local mock API at /api/vehicles')
      }
      const data = await response.json()
      setVehicles(data.vehicles || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchVehicles()
  }, [fetchVehicles])

  // Selectively replace ONLY the affected vehicle objects so unaffected memoized rows do not re-render
  const handlePositionUpdates = useCallback((updates) => {
    const updatesById = new Map(updates.map((u) => [u.id, u]))
    setVehicles((prev) =>
      prev.map((vehicle) => {
        const patch = updatesById.get(vehicle.id)
        return patch ? { ...vehicle, ...patch } : vehicle
      })
    )
    setLastTickTime(
      new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    )
  }, [])

  const streamStatus = useVehicleStream(
    handlePositionUpdates,
    streamEnabled && !loading
  )

  const handleSelectVehicle = useCallback((id, triggerEl) => {
    if (triggerEl) {
      lastRowTriggerRef.current = triggerEl
    }
    setSelectedId(id)
  }, [])

  const handleCloseDetail = useCallback(() => {
    setSelectedId(null)
    // Restore focus to the row without jumping the scroll container
    requestAnimationFrame(() => {
      lastRowTriggerRef.current?.focus({ preventScroll: true })
    })
  }, [])

  // Detail panel reads directly from the live vehicles array
  const selectedVehicle = useMemo(() => {
    if (!selectedId) return null
    return vehicles.find((v) => v.id === selectedId) ?? null
  }, [vehicles, selectedId])

  const counts = useMemo(() => {
    return vehicles.reduce(
      (acc, v) => {
        acc.total += 1
        acc[v.status] = (acc[v.status] || 0) + 1
        return acc
      },
      { total: 0, moving: 0, idle: 0, offline: 0, maintenance: 0 }
    )
  }, [vehicles])

  const filteredVehicles = useMemo(() => {
    return filterAndSortVehicles(vehicles, filters)
  }, [vehicles, filters])

  return (
    <div className="fc-shell">
      <header className="fc-header">
        <div className="fc-container fc-header-inner">
          <div className="fc-brand">
            <div className="fc-logo">FC</div>
            <div>
              <div className="fc-brand-title">Fleet Console</div>
              <div className="fc-brand-sub">
                Rawalpindi Region • Live SSE Dispatcher View
              </div>
            </div>
          </div>

          <div className="fc-header-actions">
            <div
              className={`fc-api-pill ${
                streamStatus !== 'live' ? 'fc-api-pill--warn' : ''
              }`}
            >
              <span
                className={`fc-api-dot ${
                  streamStatus !== 'live' ? 'fc-api-dot--warn' : ''
                }`}
              />
              <span>
                {streamStatus === 'live'
                  ? `Live SSE${lastTickTime ? ` • ${lastTickTime}` : ''}`
                  : `Stream: ${streamStatus}`}
              </span>
            </div>

            <button
              type="button"
              className="fc-refresh-btn"
              onClick={() => setStreamEnabled((prev) => !prev)}
            >
              {streamEnabled ? 'Pause Live' : 'Resume Live'}
            </button>

            <button
              type="button"
              className="fc-refresh-btn"
              onClick={fetchVehicles}
            >
              Refresh Feed
            </button>
          </div>
        </div>
      </header>

      <main className="fc-main">
        <div className="fc-container">
          {error && (
            <div className="fc-error-box" role="alert">
              {error} — Make sure the mock API is running via{' '}
              <code>npm run dev</code>.
            </div>
          )}

          {/* Fleet KPI Summary */}
          <section className="fc-kpi-grid" aria-label="Fleet status summary">
            <div className="fc-kpi-card">
              <div className="fc-kpi-label">Total Fleet</div>
              <div className="fc-kpi-value">{counts.total}</div>
            </div>
            <div className="fc-kpi-card">
              <div className="fc-kpi-label">Moving</div>
              <div className="fc-kpi-value">{counts.moving}</div>
            </div>
            <div className="fc-kpi-card">
              <div className="fc-kpi-label">Idle</div>
              <div className="fc-kpi-value">{counts.idle}</div>
            </div>
            <div className="fc-kpi-card">
              <div className="fc-kpi-label">Offline / Maint.</div>
              <div className="fc-kpi-value">
                {counts.offline + counts.maintenance}
              </div>
            </div>
          </section>

          <FleetControls
            filters={filters}
            onUpdateFilter={updateFilter}
            onToggleSortDir={toggleSortDir}
            onReset={resetFilters}
          />

          <section
            className={`fc-workspace ${
              selectedVehicle ? 'fc-workspace--with-detail' : ''
            }`}
          >
            <VirtualVehicleList
              vehicles={filteredVehicles}
              totalFleetCount={vehicles.length}
              loading={loading}
              selectedId={selectedId}
              onSelectVehicle={handleSelectVehicle}
            />

            <VehicleDetailPanel
              vehicle={selectedVehicle}
              onClose={handleCloseDetail}
            />
          </section>
        </div>
      </main>
    </div>
  )
}