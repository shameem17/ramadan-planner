import { removeHadithPack } from '../pwa/offlinePack'
import { clearContentCache } from '../services/content'
import { PREFERENCES_KEY } from '../stores/preferences'
import { deleteAllData } from './backup'

/**
 * Removes everything that is about this person: records, preferences, and downloaded content
 * (which shows what was read). The app's own files stay, so it still opens offline.
 * Throws if any step fails, so the UI never reports a partial reset as complete.
 */
export async function resetAllLocalData() {
  await deleteAllData()
  await clearContentCache()
  await removeHadithPack()
  localStorage.removeItem(PREFERENCES_KEY)
}

/** Other open tabs must drop what they hold in memory, or they could write it back. */
export function reloadOnResetElsewhere() {
  window.addEventListener('storage', (event) => {
    if (event.key === null || (event.key === PREFERENCES_KEY && event.newValue === null)) location.reload()
  })
}
