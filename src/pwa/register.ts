import { create } from 'zustand'

interface InstallPrompt extends Event {
  prompt: () => Promise<void>
}

interface PwaState {
  /** `ready`: a service worker holds the app shell, so the app opens without a network. */
  status: 'unsupported' | 'preparing' | 'ready' | 'failed'
  waiting: ServiceWorker | null
  install: InstallPrompt | null
}

export const usePwa = create<PwaState>(() => ({ status: 'unsupported', waiting: null, install: null }))

let accepted = false

export function applyUpdate() {
  accepted = true
  usePwa.getState().waiting?.postMessage('skip-waiting')
}

export async function promptInstall() {
  const event = usePwa.getState().install
  usePwa.setState({ install: null })
  await event?.prompt()
}

export function registerServiceWorker() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    usePwa.setState({ install: event as InstallPrompt })
  })
  window.addEventListener('appinstalled', () => usePwa.setState({ install: null }))
  // The dev server has no service worker.
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  usePwa.setState({ status: 'preparing' })

  const hadController = !!navigator.serviceWorker.controller
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Reload when an update takes over (here or in another tab), not on the first install.
    if (hadController || accepted) location.reload()
  })

  navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then((registration) => {
    const watch = (worker: ServiceWorker | null) => {
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) usePwa.setState({ waiting: worker })
        if (worker.state === 'redundant' && !registration.active) usePwa.setState({ status: 'failed' })
      })
    }
    if (registration.waiting && navigator.serviceWorker.controller) usePwa.setState({ waiting: registration.waiting })
    watch(registration.installing)
    registration.addEventListener('updatefound', () => watch(registration.installing))
    void navigator.serviceWorker.ready.then(() => usePwa.setState({ status: 'ready' }))
  }, () => usePwa.setState({ status: 'failed' }))
}
