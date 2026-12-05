import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

/** `false` is reliable; `true` only means a network exists, not that a source is reachable. */
export const useOnline = () => useSyncExternalStore(subscribe, () => navigator.onLine)
