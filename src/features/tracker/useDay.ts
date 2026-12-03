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
    deeds: await db.goodDeeds.where('date').equals(date).toArray(),
    habits: await db.habits.toArray(),
    habitDone: new Set((await db.habitLog.where('date').equals(date).toArray()).map((l) => l.habitId)),
  }), [date])
}
export type Day = NonNullable<ReturnType<typeof useDay>>
