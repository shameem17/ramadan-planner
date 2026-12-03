import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './schema'

/** Every tracking record, live. Small enough to read whole: one user, a few rows per day. */
export const useAllRecords = () =>
  useLiveQuery(async () => ({
    fasting: await db.fasting.toArray(), salah: await db.salah.toArray(), quranLog: await db.quranLog.toArray(),
    dailyWorship: await db.dailyWorship.toArray(), goodDeeds: await db.goodDeeds.toArray(),
    habits: (await db.habits.toArray()).sort((a, b) => a.id.localeCompare(b.id)), habitLog: await db.habitLog.toArray(),
    journal: await db.journal.toArray(),
  }), [])
