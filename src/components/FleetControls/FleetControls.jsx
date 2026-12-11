import { useState } from 'react'
import styles from './FleetControls.module.css'

const STATUS_OPTIONS = ['all', 'moving', 'idle', 'offline', 'maintenance']

const SORT_OPTIONS = [
  { value: 'id', label: 'Vehicle ID' },
  { value: 'plate', label: 'Plate' },
  { value: 'driverName', label: 'Driver Name' },
  { value: 'zone', label: 'Rawalpindi Zone' },
  { value: 'status', label: 'Status' },
  { value: 'speed', label: 'Speed' },
  { value: 'lastUpdate', label: 'Last Update' },
]

export default function FleetControls({
  filters,
  onUpdateFilter,
  onToggleSortDir,
  onReset,
}) {
  const [copied, setCopied] = useState(false)

  const handleCopyShareLink = () => {
    navigator.clipboard?.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <section className={styles.controls} aria-label="Filter and sort vehicles">
      <div className={styles.topRow}>
        <input
          type="search"
          className={styles.search}
          placeholder="Search ID, plate, driver, or Rawalpindi zone..."
          value={filters.q}
          onChange={(e) => onUpdateFilter('q', e.target.value)}
        />

        <div className={styles.sortGroup}>
          <label htmlFor="sort-by-select" className={styles.sortLabel}>
            Sort by
          </label>
          <select
            id="sort-by-select"
            className={styles.select}
            value={filters.sortBy}
            onChange={(e) => onUpdateFilter('sortBy', e.target.value)}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            className={styles.actionBtn}
            onClick={onToggleSortDir}
            title="Toggle sort direction"
          >
            {filters.sortDir === 'asc' ? '↑ Asc' : '↓ Desc'}
          </button>

          <button
            type="button"
            className={styles.actionBtn}
            onClick={handleCopyShareLink}
          >
            {copied ? 'Link Copied!' : 'Copy Share Link'}
          </button>

          <button type="button" className={styles.actionBtn} onClick={onReset}>
            Reset
          </button>
        </div>
      </div>

      <div className={styles.filterPills}>
        {STATUS_OPTIONS.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => onUpdateFilter('status', status)}
            className={`${styles.pill} ${
              filters.status === status ? styles.pillActive : ''
            }`}
          >
            {status}
          </button>
        ))}
      </div>
    </section>
  )
}