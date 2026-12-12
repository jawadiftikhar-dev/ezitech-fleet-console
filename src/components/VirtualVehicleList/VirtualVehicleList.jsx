import { useEffect, useRef, useState } from 'react'
import VehicleRow from '../VehicleRow/VehicleRow'
import styles from './VirtualVehicleList.module.css'
import useScrollMetrics from '../../hooks/useScrollMetrics'

const ROW_HEIGHT = 56
const OVERSCAN = 5
const DEFAULT_VIEWPORT_HEIGHT = 540

export default function VirtualVehicleList({
  vehicles,
  totalFleetCount,
  loading,
  selectedId,
  onSelectVehicle,
  metricsSlot,
  const { metrics, recordScrollFrame } = useScrollMetrics()
}) {
  const scrollRef = useRef(null)
  const rafRef = useRef(null)

  const [scrollTop, setScrollTop] = useState(0)
  const [viewportHeight, setViewportHeight] = useState(DEFAULT_VIEWPORT_HEIGHT)

  // Keep viewport height accurate if the container resizes
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return undefined

    setViewportHeight(el.clientHeight || DEFAULT_VIEWPORT_HEIGHT)

    if (typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.contentRect.height > 0) {
          setViewportHeight(entry.contentRect.height)
        }
      }
    })
    observer.observe(el)

    return () => observer.disconnect()
  }, [])

  // Preserve scroll position when filters change; clamp only if list shrinks past scrollTop
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return

    const totalHeight = vehicles.length * ROW_HEIGHT
    const maxScrollTop = Math.max(0, totalHeight - viewportHeight)

    if (el.scrollTop > maxScrollTop) {
      el.scrollTop = maxScrollTop
      setScrollTop(maxScrollTop)
    }
  }, [vehicles.length, viewportHeight])

  useEffect(() => {
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

const handleScroll = (e) => {
  recordScrollFrame()
  const nextScrollTop = e.currentTarget.scrollTop
  if (rafRef.current) return

  rafRef.current = requestAnimationFrame(() => {
    setScrollTop(nextScrollTop)
    rafRef.current = null
  })
}

  const totalCount = vehicles.length
  const totalHeight = totalCount * ROW_HEIGHT

  const visibleStart = Math.floor(scrollTop / ROW_HEIGHT)
  const visibleCount = Math.ceil(viewportHeight / ROW_HEIGHT)

  const startIndex = Math.max(0, visibleStart - OVERSCAN)
  const endIndex = Math.min(totalCount, visibleStart + visibleCount + OVERSCAN)

  const visibleVehicles = vehicles.slice(startIndex, endIndex)
  const offsetY = startIndex * ROW_HEIGHT

  return (
    <div className={styles.card}>
      <div className={styles.metaBar}>
        <span>
          Showing <strong>{totalCount}</strong> of{' '}
          <strong>{totalFleetCount}</strong> vehicles
        </span>

<div className={styles.telemetry}>
  <span className={styles.domBadge}>
    DOM Rows: {visibleVehicles.length} / {totalCount}
  </span>
  <span className={styles.domBadge}>
    Scroll: {metrics.fps} fps ({metrics.frameMs} ms)
  </span>
  {metricsSlot}
</div>
      </div>

      <div className={styles.tableFrame}>
        <div className={styles.tableInner} role="table" aria-label="Fleet vehicles">
          <div className={styles.headerRow} role="row">
            <div role="columnheader">ID</div>
            <div role="columnheader">Plate</div>
            <div role="columnheader">Driver (Sample)</div>
            <div role="columnheader">Zone</div>
            <div role="columnheader">Status</div>
            <div role="columnheader">Speed</div>
            <div role="columnheader">Updated</div>
          </div>

          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className={styles.scrollViewport}
            data-testid="virtual-scroll-viewport"
          >
            {loading ? (
              <div className={styles.emptyState}>
                Loading 400 sample vehicles...
              </div>
            ) : totalCount === 0 ? (
              <div className={styles.emptyState}>
                No vehicles match the active filters.
              </div>
            ) : (
              <div
                className={styles.spacer}
                style={{ height: `${totalHeight}px` }}
                role="rowgroup"
              >
                <div
                  className={styles.window}
                  style={{ transform: `translateY(${offsetY}px)` }}
                >
                  {visibleVehicles.map((vehicle) => (
                    <VehicleRow
                      key={vehicle.id}
                      vehicle={vehicle}
                      isSelected={selectedId === vehicle.id}
                      onSelect={onSelectVehicle}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}