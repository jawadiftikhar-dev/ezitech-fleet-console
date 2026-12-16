import { useEffect, useRef, useState } from 'react'

export default function useVehicleStream(onPositionUpdates, enabled = true) {
  const [streamStatus, setStreamStatus] = useState('connecting')
  const callbackRef = useRef(onPositionUpdates)

  useEffect(() => {
    callbackRef.current = onPositionUpdates
  }, [onPositionUpdates])

  useEffect(() => {
    if (!enabled) {
      setStreamStatus('paused')
      return undefined
    }

    setStreamStatus('connecting')
    const eventSource = new EventSource('/api/vehicles/stream')

    eventSource.addEventListener('connected', () => {
      setStreamStatus('live')
    })

    eventSource.addEventListener('positions', (event) => {
      try {
        const payload = JSON.parse(event.data)
        if (Array.isArray(payload.updates) && payload.updates.length > 0) {
          callbackRef.current?.(payload.updates)
        }
        setStreamStatus('live')
      } catch {
        // Ignore malformed event payloads
      }
    })

    eventSource.onerror = () => {
      setStreamStatus('reconnecting')
    }

    return () => {
      eventSource.close()
    }
  }, [enabled])

  return streamStatus
}