import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'

const STATUS_OPTIONS = ['all', 'moving', 'idle', 'offline', 'maintenance']

export default function App() {
  const [vehicles, setVehicles] = useState([])
  const [selectedVehicle, setSelectedVehicle] = useState(null)
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchVehicleById = useCallback(async (id) => {
    setDetailLoading(true)
    try {
      const response = await fetch(`/api/vehicles/${encodeURIComponent(id)}`)
      if (!response.ok) {
        throw new Error(`Failed to fetch vehicle ${id}`)
      }
      const data = await response.json()
      setSelectedVehicle(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setDetailLoading(false)
    }
  }, [])

  const fetchVehicles = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await fetch('/api/vehicles')
      if (!response.ok) {
        throw new Error('Could not reach local mock API at /api/vehicles')
      }
      const data = await response.json()
      const list = data.vehicles || []
      setVehicles(list)

      if (list.length > 0) {
        fetchVehicleById(list[0].id)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [fetchVehicleById])

  useEffect(() => {
    fetchVehicles()
  }, [fetchVehicles])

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
    const query = searchQuery.trim().toLowerCase()
    return vehicles.filter((v) => {
      const matchesStatus =
        statusFilter === 'all' || v.status === statusFilter
      const matchesQuery =
        !query ||
        v.id.toLowerCase().includes(query) ||
        v.plate.toLowerCase().includes(query) ||
        v.driverName.toLowerCase().includes(query) ||
        v.zone.toLowerCase().includes(query)
      return matchesStatus && matchesQuery
    })
  }, [vehicles, statusFilter, searchQuery])

  return (
    <div className="fc-shell">
      <header className="fc-header">
        <div className="fc-container fc-header-inner">
          <div className="fc-brand">
            <div className="fc-logo">EF</div>
            <div>
              <div className="fc-brand-title">Ezitech Fleet Console</div>
              <div className="fc-brand-sub">
                Rawalpindi Region • Synthetic Sample Fleet
              </div>
            </div>
          </div>

          <div className="fc-header-actions">
            <div className="fc-api-pill">
              <span className="fc-api-dot" />
              <span>{loading ? 'Loading API...' : `${counts.total} Vehicles`}</span>
            </div>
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
              {error} — Make sure the mock API is running via <code>npm run dev</code>.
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

          {/* Search & Status Filters */}
          <section className="fc-controls" aria-label="Filter vehicles">
            <input
              type="search"
              className="fc-search"
              placeholder="Search plate, driver, ID, or Rawalpindi zone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />

            <div className="fc-filter-pills">
              {STATUS_OPTIONS.map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`fc-pill-btn ${
                    statusFilter === status ? 'fc-pill-btn--active' : ''
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </section>

          {/* Vehicle Table + Selected Vehicle Inspector */}
          <section className="fc-workspace">
            <div className="fc-table-card">
              <div className="fc-table-meta">
                <span>
                  Showing <strong>{filteredVehicles.length}</strong> of{' '}
                  <strong>{vehicles.length}</strong> vehicles
                </span>
                <span className="fc-mono">GET /api/vehicles</span>
              </div>

              <div className="fc-table-scroll">
                <table className="fc-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Plate</th>
                      <th>Driver (Sample)</th>
                      <th>Zone</th>
                      <th>Status</th>
                      <th>Speed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td colSpan={6}>Loading 400 sample vehicles...</td>
                      </tr>
                    ) : filteredVehicles.length === 0 ? (
                      <tr>
                        <td colSpan={6}>No vehicles match your filter.</td>
                      </tr>
                    ) : (
                      filteredVehicles.map((vehicle) => {
                        const isSelected = selectedVehicle?.id === vehicle.id
                        return (
                          <tr
                            key={vehicle.id}
                            onClick={() => fetchVehicleById(vehicle.id)}
                            className={`fc-row ${
                              isSelected ? 'fc-row--selected' : ''
                            }`}
                          >
                            <td className="fc-mono">{vehicle.id}</td>
                            <td className="fc-mono">{vehicle.plate}</td>
                            <td>{vehicle.driverName}</td>
                            <td>{vehicle.zone}</td>
                            <td>
                              <span
                                className={`fc-badge fc-badge--${vehicle.status}`}
                              >
                                {vehicle.status}
                              </span>
                            </td>
                            <td className="fc-mono">{vehicle.speed} km/h</td>
                          </tr>
                        )
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Single Vehicle Detail Panel */}
            <aside className="fc-detail-card" aria-label="Selected vehicle details">
              {detailLoading ? (
                <p>Loading vehicle details...</p>
              ) : selectedVehicle ? (
                <>
                  <div className="fc-detail-header">
                    <div>
                      <div className="fc-mono">{selectedVehicle.id}</div>
                      <h2 className="fc-detail-title">
                        {selectedVehicle.plate}
                      </h2>
                    </div>
                    <span
                      className={`fc-badge fc-badge--${selectedVehicle.status}`}
                    >
                      {selectedVehicle.status}
                    </span>
                  </div>

                  <div className="fc-detail-list">
                    <div className="fc-detail-item">
                      <span className="fc-detail-key">Driver</span>
                      <span className="fc-detail-val">
                        {selectedVehicle.driverName}
                      </span>
                    </div>
                    <div className="fc-detail-item">
                      <span className="fc-detail-key">Type</span>
                      <span className="fc-detail-val">
                        {selectedVehicle.vehicleType}
                      </span>
                    </div>
                    <div className="fc-detail-item">
                      <span className="fc-detail-key">Zone</span>
                      <span className="fc-detail-val">
                        {selectedVehicle.zone}, Rawalpindi
                      </span>
                    </div>
                    <div className="fc-detail-item">
                      <span className="fc-detail-key">Coordinates</span>
                      <span className="fc-detail-val fc-mono">
                        {selectedVehicle.lat}, {selectedVehicle.lng}
                      </span>
                    </div>
                    <div className="fc-detail-item">
                      <span className="fc-detail-key">Speed</span>
                      <span className="fc-detail-val fc-mono">
                        {selectedVehicle.speed} km/h
                      </span>
                    </div>
                    <div className="fc-detail-item">
                      <span className="fc-detail-key">Last Update</span>
                      <span className="fc-detail-val fc-mono">
                        {new Date(selectedVehicle.lastUpdate).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>

                  <div className="fc-endpoint-note">
                    Fetched from: GET /api/vehicles/{selectedVehicle.id}
                  </div>
                </>
              ) : (
                <p>Select a vehicle row to inspect its API details.</p>
              )}
            </aside>
          </section>
        </div>
      </main>
    </div>
  )
}