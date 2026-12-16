import { memo, useRef } from 'react'
import styles from './VehicleRow.module.css'

function VehicleRow({ vehicle, isSelected, onSelect }) {
  const renderCount = useRef(0)
  renderCount.current += 1

  return (
    <div
      role="row"
      tabIndex={0}
      data-virtual-row="true"
      data-vehicle-id={vehicle.id}
      data-renders={renderCount.current}
      aria-selected={isSelected}
      onClick={(e) => onSelect(vehicle.id, e.currentTarget)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(vehicle.id, e.currentTarget)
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
          second: '2-digit',
        })}
      </div>
    </div>
  )
}

export default memo(VehicleRow)