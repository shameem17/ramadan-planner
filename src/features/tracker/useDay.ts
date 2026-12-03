import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/schema'

/** Everything recorded for one day. `undefined` while loading. */
export function useDay(date: string) {
  return useLiveQuery(async () => ({
    date,
    fasting: await db.fasting.get(date),
    salah: await db.salah.get(date),
    quran: await db.quranLog.get(date),
    worship: await db.dailyWorship.get(date),
    deeds: (await db.goodDeeds.where('date').equals(date).toArray()).sort((a, b) => a.id.localeCompare(b.id)),
    habits: (await db.habits.toArray()).sort((a, b) => a.id.localeCompare(b.id)),
    habitLog: await db.habitLog.where('date').equals(date).toArray(),
  }), [date])
}
export type Day = NonNullable<ReturnType<typeof useDay>>
