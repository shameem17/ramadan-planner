import { toast } from '../components/ui/overlays'
import { usePreferences } from '../stores/preferences'

/** Tells the user when a write fails, and asks the browser not to evict their records. */
export function guardStorage() {
  // Writes are fire-and-forget in the UI; a failed one must not look saved.
  window.addEventListener('unhandledrejection', (e) => {
    const reason = e.reason as { name?: string; inner?: { name?: string } } | undefined
    if (!/Abort|Quota|Database|Transaction|OpenFailed|InvalidState|DataClone|Unknown/.test(`${reason?.name} ${reason?.inner?.name}`)) return
    toast(usePreferences.getState().language === 'en' ? 'Could not save. Check this browser’s storage.' : 'সংরক্ষণ করা গেল না। ব্রাউজারের স্টোরেজ পরীক্ষা করুন।')
  })
  // Best effort: browsers may refuse, and the app works either way.
  navigator.storage?.persist?.().catch(() => false)
}
