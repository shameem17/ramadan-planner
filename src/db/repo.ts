import { db, PRAYERS, type Bookmark, type DailyWorship, type DeedType, type FastState, type Goal, type HabitArea, type HabitKind, type Prayer, type SalahRecord, type SalahState } from './schema'

export const LIMITS = { istighfar: 100_000, durood: 100_000, taraweeh: 20, pages: 2000, juz: 90, minutes: 1440, listenMinutes: 1440, habit: 100_000 }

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

const clamp = (n: number, max: number) => Math.round(Math.min(max, Math.max(0, n)) * 100) / 100

/*
 * Counters are changed by a delta inside a transaction. Computing `shown value + 1` in the UI
 * would lose taps that arrive before the screen has re-rendered.
 */
export async function bumpWorship(date: string, field: 'istighfar' | 'durood', delta: number) {
  await db.transaction('rw', db.dailyWorship, async () => {
    const old = await db.dailyWorship.get(date)
    await db.dailyWorship.put({ ...old, date, [field]: clamp((old?.[field] ?? 0) + delta, LIMITS[field]), updatedAt: now() })
  })
}

export async function toggleDua(date: string, duaId: string) {
  await db.transaction('rw', db.dailyWorship, async () => {
    const old = await db.dailyWorship.get(date)
    const ids = old?.duaIds ?? []
    const duaIds = ids.includes(duaId) ? ids.filter((id) => id !== duaId) : [...ids, duaId]
    await db.dailyWorship.put({ ...old, date, duaIds, updatedAt: now() })
  })
}

export async function bumpTaraweeh(date: string, delta: number) {
  await db.transaction('rw', db.salah, async () => {
    const old = await db.salah.get(date)
    await db.salah.put({ ...old, date, taraweeh: clamp((old?.taraweeh ?? 0) + delta, LIMITS.taraweeh), updatedAt: now() })
  })
}

/** Fills only the prayers that have no record yet. */
export async function markRemainingPrayers(date: string) {
  await db.transaction('rw', db.salah, async () => {
    const old = await db.salah.get(date)
    const filled = Object.fromEntries(PRAYERS.map((p) => [p, old?.[p] ?? 'onTime']))
    await db.salah.put({ ...old, ...filled, date, updatedAt: now() })
  })
}

export type QuranField = 'pages' | 'juz' | 'minutes' | 'listenMinutes'

async function writeQuran(date: string, field: QuranField, next: (current: number) => number) {
  await db.transaction('rw', db.quranLog, async () => {
    const old = await db.quranLog.get(date)
    const record = { ...old, pages: old?.pages ?? 0, date, updatedAt: now() }
    record[field] = clamp(next(old?.[field] ?? 0), LIMITS[field])
    if (record.pages || record.juz || record.minutes || record.listenMinutes) await db.quranLog.put(record)
    else await db.quranLog.delete(date)
  })
}
export const setQuran = (date: string, field: QuranField, value: number) => writeQuran(date, field, () => value)
export const bumpQuran = (date: string, field: QuranField, delta: number) => writeQuran(date, field, (v) => v + delta)

export const addDeed = (date: string, text: string, type: DeedType) => db.goodDeeds.add({ id: newId(), date, text, type, updatedAt: now() })
export const updateDeed = (id: string, patch: { text?: string; type?: DeedType }) => db.goodDeeds.update(id, { ...patch, updatedAt: now() })

export type HabitInput = { title: string; kind: HabitKind; area: HabitArea; target?: number }
export const addHabit = (input: HabitInput) => db.habits.add({ ...input, id: newId(), updatedAt: now() })
export const updateHabit = (id: string, input: HabitInput) => db.habits.put({ ...input, id, updatedAt: now() })
export const removeHabit = (id: string) =>
  db.transaction('rw', db.habits, db.habitLog, async () => {
    await db.habits.delete(id)
    await db.habitLog.filter((l) => l.habitId === id).delete()
  })
export async function setHabitDone(habitId: string, date: string, done: boolean) {
  if (done) await db.habitLog.put({ habitId, date, updatedAt: now() })
  else await db.habitLog.delete([habitId, date])
}
export async function bumpHabit(habitId: string, date: string, delta: number) {
  await db.transaction('rw', db.habitLog, async () => {
    const old = await db.habitLog.get([habitId, date])
    const value = clamp((old?.value ?? 0) + delta, LIMITS.habit)
    if (value) await db.habitLog.put({ habitId, date, value, updatedAt: now() })
    else await db.habitLog.delete([habitId, date])
  })
}

export const saveGoal = (goal: Omit<Goal, 'updatedAt'>) => db.goals.put({ ...goal, updatedAt: now() })
export const bumpGoal = (id: string, delta: number) =>
  db.transaction('rw', db.goals, async () => {
    const old = await db.goals.get(id)
    if (old) await db.goals.put({ ...old, manual: Math.max(0, old.manual + delta), updatedAt: now() })
  })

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
