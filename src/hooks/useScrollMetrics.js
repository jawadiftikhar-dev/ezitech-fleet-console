import { useCallback, useEffect, useRef, useState } from 'react'

export default function useScrollMetrics() {
  const [metrics, setMetrics] = useState({ fps: 60, frameMs: 16.7 })
  const frameTimestampsRef = useRef([])
  const idleTimerRef = useRef(null)
  const rafRef = useRef(null)

  const recordScrollFrame = useCallback(() => {
    if (rafRef.current) return

    rafRef.current = requestAnimationFrame((now) => {
      rafRef.current = null
      const timestamps = frameTimestampsRef.current
      timestamps.push(now)

      // Keep a sliding window of the last 20 scroll frames
      if (timestamps.length > 20) {
        timestamps.shift()
      }

      if (timestamps.length >= 2) {
        const elapsed = timestamps[timestamps.length - 1] - timestamps[0]
        const frameCount = timestamps.length - 1
        if (elapsed > 0) {
          const avgFrameMs = elapsed / frameCount
          const fps = Math.min(120, Math.round(1000 / avgFrameMs))
          setMetrics({
            fps,
            frameMs: Number(avgFrameMs.toFixed(1)),
          })
        }
      }

      clearTimeout(idleTimerRef.current)
      idleTimerRef.current = setTimeout(() => {
        frameTimestampsRef.current = []
      }, 300)
    })
  }, [])

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      clearTimeout(idleTimerRef.current)
    }
  }, [])

  return { metrics, recordScrollFrame }
}