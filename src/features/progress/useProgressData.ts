import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/schema'
import { useAllRecords } from '../../db/useAllRecords'
import { useKhatam } from '../quran/useQuranData'

/** Everything the Progress screen and report read, live from IndexedDB. Undefined while loading. */
export function useProgressData() {
  const records = useAllRecords()
  const goals = useLiveQuery(() => db.goals.toArray(), [])
  const khatam = useKhatam()
  return records && goals && khatam !== undefined ? { records, goals, khatam } : undefined
}

export const hasAnyRecord = (r: NonNullable<ReturnType<typeof useAllRecords>>) =>
  [r.salah, r.fasting, r.quranLog, r.dailyWorship, r.goodDeeds, r.habitLog, r.journal].some((rows) => rows.length > 0)
