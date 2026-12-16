import { useEffect, useRef } from 'react'
import styles from './VehicleDetailPanel.module.css'

export default function VehicleDetailPanel({ vehicle, onClose }) {
  const panelRef = useRef(null)

  useEffect(() => {
    if (!vehicle) return undefined

    // Focus panel without scrolling so list scroll position never shifts
    panelRef.current?.focus({ preventScroll: true })

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose?.()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [vehicle?.id, onClose])

  if (!vehicle) return null

  return (
    <aside
      ref={panelRef}
      tabIndex={-1}
      role="region"
      aria-label={`Vehicle details for ${vehicle.plate}`}
      className={styles.panel}
    >
      <div className={styles.header}>
        <div>
          <div className={styles.idLabel}>{vehicle.id}</div>
          <h2 className={styles.title}>{vehicle.plate}</h2>
        </div>

        <div className={styles.headerActions}>
          <span className={`${styles.badge} ${styles[vehicle.status]}`}>
            {vehicle.status}
          </span>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={() => onClose?.()}
            aria-label="Close vehicle details"
            title="Close (Esc)"
          >
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
              <path
                d="M5 5L15 15M15 5L5 15"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>

      <div className={styles.list}>
        <div className={styles.item}>
          <span className={styles.key}>Driver</span>
          <span className={styles.val}>{vehicle.driverName}</span>
        </div>
        <div className={styles.item}>
          <span className={styles.key}>Vehicle Type</span>
          <span className={styles.val}>{vehicle.vehicleType}</span>
        </div>
        <div className={styles.item}>
          <span className={styles.key}>Zone</span>
          <span className={styles.val}>{vehicle.zone}, Rawalpindi</span>
        </div>
        <div className={styles.item}>
          <span className={styles.key}>Status</span>
          <span className={styles.val} style={{ textTransform: 'capitalize' }}>
            {vehicle.status}
          </span>
        </div>
        <div className={styles.item}>
          <span className={styles.key}>Latitude</span>
          <span className={`${styles.val} ${styles.mono}`}>{vehicle.lat}</span>
        </div>
        <div className={styles.item}>
          <span className={styles.key}>Longitude</span>
          <span className={`${styles.val} ${styles.mono}`}>{vehicle.lng}</span>
        </div>
        <div className={styles.item}>
          <span className={styles.key}>Speed</span>
          <span className={`${styles.val} ${styles.mono}`}>
            {vehicle.speed} km/h
          </span>
        </div>
        <div className={styles.item}>
          <span className={styles.key}>Last Update</span>
          <span className={`${styles.val} ${styles.mono}`}>
            {new Date(vehicle.lastUpdate).toLocaleString()}
          </span>
        </div>
      </div>

      <div className={styles.footerNote}>
        <span>Live-synced from fleet data</span>
        <span className={styles.mono}>Esc to close</span>
      </div>
    </aside>
  )
}