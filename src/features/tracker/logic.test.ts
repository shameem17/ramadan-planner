import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { createBackup, deleteAllData, parseBackup, restoreBackup } from '../../db/backup'
import { addDeed, addHabit, bumpHabit, bumpQuran, bumpTaraweeh, bumpWorship, markRemainingPrayers, removeHabit, setPrayer, setQuran, toggleDua, updateDeed, updateHabit } from '../../db/repo'
import { db } from '../../db/schema'
import { ramadanSeason, toDateKey } from '../../lib/date'
import { defaultPreferences } from '../../stores/preferences'
import { daySummary, periodSummary, type AllRecords } from './logic'

const D = '2026-03-01'
beforeEach(() => deleteAllData())

async function all(): Promise<AllRecords> {
  return { fasting: await db.fasting.toArray(), salah: await db.salah.toArray(), quranLog: await db.quranLog.toArray(), dailyWorship: await db.dailyWorship.toArray(), goodDeeds: await db.goodDeeds.toArray(), habits: await db.habits.toArray(), habitLog: await db.habitLog.toArray(), journal: [] }
}

describe('daily writes', () => {
  it('counts every simultaneous tap', async () => {
    await Promise.all(Array.from({ length: 25 }, () => bumpWorship(D, 'istighfar', 1)))
    await Promise.all(Array.from({ length: 4 }, () => bumpTaraweeh(D, 2)))
    await Promise.all([bumpQuran(D, 'pages', 5), bumpQuran(D, 'juz', 0.25), bumpQuran(D, 'listenMinutes', 15)])
    expect((await db.dailyWorship.get(D))?.istighfar).toBe(25)
    expect((await db.salah.get(D))?.taraweeh).toBe(8)
    expect(await db.quranLog.get(D)).toMatchObject({ pages: 5, juz: 0.25, listenMinutes: 15 })
  })
  it('removes an empty Quran record and never goes below zero', async () => {
    await setQuran(D, 'minutes', 10)
    await bumpQuran(D, 'minutes', -30)
    expect(await db.quranLog.get(D)).toBeUndefined()
  })
  it('fills only unrecorded prayers', async () => {
    await setPrayer(D, 'fajr', 'qada')
    await markRemainingPrayers(D)
    expect(await db.salah.get(D)).toMatchObject({ fajr: 'qada', dhuhr: 'onTime', isha: 'onTime' })
  })
  it('edits and deletes custom activities with their history', async () => {
    const id = await addHabit({ title: 'a', kind: 'count', area: 'personal', target: 3 })
    await bumpHabit(id, D, 2)
    await updateHabit(id, { title: 'b', kind: 'count', area: 'worship', target: 2 })
    expect(await db.habits.get(id)).toMatchObject({ title: 'b', area: 'worship' })
    await removeHabit(id)
    expect(await db.habitLog.count()).toBe(0)
  })
})

describe('categories', () => {
  it('keeps obligatory, voluntary and habits apart', async () => {
    await setPrayer(D, 'fajr', 'jamaah')
    await toggleDua(D, 'iftar')
    const deed = await addDeed(D, 'x', 'deed')
    await updateDeed(deed, { type: 'sadaqah' })
    const habit = await addHabit({ title: 'read', kind: 'count', area: 'personal', target: 2 })
    await bumpHabit(habit, D, 1)
    const summary = async () => { const r = await all(); return daySummary({ salah: r.salah[0], worship: r.dailyWorship[0], deeds: r.goodDeeds, habits: r.habits, habitLog: r.habitLog }) }
    expect(await summary()).toMatchObject({ salah: { done: 1, total: 5 }, voluntary: { done: 2, total: 10 }, habits: { done: 0, total: 1 } })
    await bumpHabit(habit, D, 1)
    expect((await summary()).habits.done).toBe(1)
    const month = periodSummary(await all(), [D, '2026-03-02'])
    expect(month.salah).toMatchObject({ done: 1, total: 10, jamaah: 1 })
    expect(month.totals).toMatchObject({ sadaqah: 1, deeds: 0, duas: 1 })
    expect(month.habits[0]?.days).toBe(1)
  })
  it('keeps the new fields through a backup', async () => {
    await setQuran(D, 'juz', 1.5)
    await toggleDua(D, 'iftar')
    const habit = await addHabit({ title: 'h', kind: 'count', area: 'worship', target: 5 })
    await bumpHabit(habit, D, 4)
    await addDeed(D, 'x', 'sadaqah')
    const text = JSON.stringify(await createBackup(defaultPreferences))
    const before = await all()
    await deleteAllData()
    await restoreBackup(parseBackup(text))
    expect(await all()).toEqual(before)
  })
})

describe('season', () => {
  it('always has 30 days and can look one year back', () => {
    const today = new Date(2026, 11, 3, 12)
    const next = ramadanSeason(today)
    const previous = ramadanSeason(today, 0, 1)
    expect([next.year, next.days.length, toDateKey(next.days[0]!), next.length]).toEqual([1448, 30, '2027-02-08', 29])
    expect([previous.year, toDateKey(previous.days[0]!)]).toEqual([1447, '2026-02-18'])
  })
})
