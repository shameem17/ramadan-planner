import { useEffect, useState } from 'react'
import { toDateKey } from './date'

/** Current date, refreshed when the civil day changes or the app returns to the foreground. */
export function useToday(): Date {
  const [today, setToday] = useState(() => new Date())
  useEffect(() => {
    const refresh = () => setToday((prev) => (toDateKey(prev) === toDateKey(new Date()) ? prev : new Date()))
    const timer = window.setInterval(refresh, 30_000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return today
}
