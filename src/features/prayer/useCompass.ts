import { useCallback, useEffect, useRef, useState } from 'react'
import { magneticHeading, smoothAngle, type OrientationReading } from '../../lib/compass'

export type CompassStatus = 'off' | 'starting' | 'active' | 'unsupported' | 'denied' | 'no-north'

interface PermissionedOrientation { requestPermission?: () => Promise<'granted' | 'denied'> }

/**
 * Device heading from the orientation sensors. It never leaves the device and is not stored.
 * Starting must follow a tap: iOS only asks for permission from a user gesture.
 */
export function useCompass() {
  const [status, setStatus] = useState<CompassStatus>('off')
  const [heading, setHeading] = useState<number | null>(null)
  const stopper = useRef<(() => void) | null>(null)

  const stop = useCallback(() => { stopper.current?.(); stopper.current = null; setStatus('off'); setHeading(null) }, [])
  useEffect(() => () => stopper.current?.(), [])

  const start = useCallback(async () => {
    if (stopper.current || typeof DeviceOrientationEvent === 'undefined') {
      if (typeof DeviceOrientationEvent === 'undefined') setStatus('unsupported')
      return
    }
    setStatus('starting')
    const ask = (DeviceOrientationEvent as unknown as PermissionedOrientation).requestPermission
    if (typeof ask === 'function') {
      try {
        if ((await ask.call(DeviceOrientationEvent)) !== 'granted') return setStatus('denied')
      } catch {
        return setStatus('denied')
      }
    }
    let smoothed: number | null = null
    let last = 0
    let gotNorth = false
    const onEvent = (e: Event) => {
      const reading = e as unknown as OrientationReading
      const value = magneticHeading(reading, window.screen.orientation?.angle ?? 0)
      if (value === null) return
      gotNorth = true
      smoothed = smoothAngle(smoothed, value)
      const now = performance.now()
      if (now - last < 80) return // About a dozen updates a second is plenty for a dial.
      last = now
      setHeading(smoothed)
      setStatus('active')
    }
    // Android Chrome reports a north-referenced value only on the "absolute" event.
    const type = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation'
    window.addEventListener(type, onEvent)
    const timer = window.setTimeout(() => { if (!gotNorth) { stop(); setStatus('no-north') } }, 3000)
    stopper.current = () => { window.removeEventListener(type, onEvent); window.clearTimeout(timer) }
  }, [stop])

  return { status, heading, start, stop }
}
