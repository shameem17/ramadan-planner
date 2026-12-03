import { db, type Bookmark, type DailyWorship, type FastState, type Goal, type Prayer, type SalahRecord, type SalahState } from './schema'

const now = () => Date.now()
export const newId = () => `${now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export async function setFasting(date: string, status: FastState | undefined) {
  if (status) await db.fasting.put({ date, status, updatedAt: now() })
  else await db.fasting.delete(date)
}

/** Read-modify-write inside a transaction so quick taps never overwrite each other. */
export async function patchSalah(date: string, patch: Partial<SalahRecord>) {
  await db.transaction('rw', db.salah, async () => {
    const old = await db.salah.get(date)
    await db.salah.put({ ...old, ...patch, date, updatedAt: now() })
  })
}
export const setPrayer = (date: string, prayer: Prayer, state: SalahState | undefined) => patchSalah(date, { [prayer]: state })

export async function patchWorship(date: string, patch: Partial<DailyWorship>) {
  await db.transaction('rw', db.dailyWorship, async () => {
    const old = await db.dailyWorship.get(date)
    await db.dailyWorship.put({ ...old, ...patch, date, updatedAt: now() })
  })
}

export async function setPages(date: string, pages: number) {
  if (pages > 0) await db.quranLog.put({ date, pages, updatedAt: now() })
  else await db.quranLog.delete(date)
}

export const addDeed = (date: string, text: string) => db.goodDeeds.add({ id: newId(), date, text, updatedAt: now() })
export const addHabit = (title: string) => db.habits.add({ id: newId(), title, updatedAt: now() })
export const removeHabit = (id: string) =>
  db.transaction('rw', db.habits, db.habitLog, async () => {
    await db.habits.delete(id)
    await db.habitLog.filter((l) => l.habitId === id).delete()
  })
export async function setHabitDone(habitId: string, date: string, done: boolean) {
  if (done) await db.habitLog.put({ habitId, date, updatedAt: now() })
  else await db.habitLog.delete([habitId, date])
}

export const saveGoal = (goal: Omit<Goal, 'updatedAt'>) => db.goals.put({ ...goal, updatedAt: now() })

export async function saveText(table: 'journal' | 'plans', date: string, text: string) {
  if (text.trim()) await db[table].put({ date, text, updatedAt: now() })
  else await db[table].delete(date)
}

export async function toggleBookmark(type: Bookmark['type'], ref: string): Promise<boolean> {
  const id = `${type}:${ref}`
  return db.transaction('rw', db.bookmarks, async () => {
    if (await db.bookmarks.get(id)) {
      await db.bookmarks.delete(id)
      return false
    }
    await db.bookmarks.add({ id, type, ref, updatedAt: now() })
    return true
  })
}

export const setMeta = (key: string, value: unknown) => db.meta.put({ key, value, updatedAt: now() })
