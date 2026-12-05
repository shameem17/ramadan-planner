import { useCallback, useEffect, useState } from 'react'

type State<T> = { key: string; data?: T; error?: boolean }

export function useContent<T>(key: string, load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({ key })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let live = true
    setState({ key })
    load().then(
      (data) => live && setState({ key, data }),
      () => live && setState({ key, error: true }),
    )
    return () => { live = false }
    // `key` identifies the request; `load` is recreated on every render.
  }, [key, attempt]) // eslint-disable-line
  // Try again by itself once the connection returns.
  const failed = !!state.error
  useEffect(() => {
    if (!failed) return
    const again = () => setAttempt((a) => a + 1)
    window.addEventListener('online', again, { once: true })
    return () => window.removeEventListener('online', again)
  }, [failed])
  const fresh = state.key === key ? state : { key }
  return { data: (fresh as State<T>).data, error: (fresh as State<T>).error, retry: useCallback(() => setAttempt((a) => a + 1), []) }
}
