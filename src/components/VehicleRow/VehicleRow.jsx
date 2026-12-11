import { memo } from 'react'
import styles from './VehicleRow.module.css'

function VehicleRow({ vehicle, isSelected, onSelect }) {
  return (
    <div
      role="row"
      tabIndex={0}
      data-virtual-row="true"
      aria-selected={isSelected}
      onClick={() => onSelect(vehicle.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(vehicle.id)
        }
      }}
      className={`${styles.row} ${isSelected ? styles.selected : ''}`}
    >
      <div role="cell" className={`${styles.cell} ${styles.mono}`}>
        {vehicle.id}
      </div>
      <div role="cell" className={`${styles.cell} ${styles.mono}`}>
        {vehicle.plate}
      </div>
      <div role="cell" className={styles.cell} title={vehicle.driverName}>
        {vehicle.driverName}
      </div>
      <div
        role="cell"
        className={`${styles.cell} ${styles.muted}`}
        title={vehicle.zone}
      >
        {vehicle.zone}
      </div>
      <div role="cell" className={styles.cell}>
        <span className={`${styles.badge} ${styles[vehicle.status]}`}>
          {vehicle.status}
        </span>
      </div>
      <div role="cell" className={`${styles.cell} ${styles.mono}`}>
        {vehicle.speed} km/h
      </div>
      <div role="cell" className={`${styles.cell} ${styles.mono} ${styles.muted}`}>
        {new Date(vehicle.lastUpdate).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })}
      </div>
    </div>
  )
}

export default memo(VehicleRow)