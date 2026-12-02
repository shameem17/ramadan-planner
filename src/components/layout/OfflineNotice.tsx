import { WifiOff } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { useI18n } from '../../i18n'

function subscribe(onChange: () => void) {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

export function OfflineNotice() {
  const { t } = useI18n()
  const online = useSyncExternalStore(subscribe, () => navigator.onLine)
  return (
    <div role="status">
      {!online && (
        <p className="flex items-center gap-2 border-b border-line bg-surface px-5 py-2 text-sm">
          <WifiOff aria-hidden size={16} />
          {t.offline}
        </p>
      )}
    </div>
  )
}
