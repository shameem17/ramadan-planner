import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { defaultPreferences } from '../stores/preferences'
import { createBackup, deleteAllData, parseBackup, restoreBackup } from './backup'
import { setFasting, setPrayer, toggleBookmark } from './repo'
import { db } from './schema'

beforeEach(() => deleteAllData())

describe('records', () => {
  it('keeps both prayers when tapped at the same time', async () => {
    await Promise.all([setPrayer('2027-02-10', 'fajr', 'jamaah'), setPrayer('2027-02-10', 'dhuhr', 'onTime')])
    expect(await db.salah.get('2027-02-10')).toMatchObject({ fajr: 'jamaah', dhuhr: 'onTime' })
  })
  it('toggles bookmarks', async () => {
    expect(await toggleBookmark('ayah', '1:1')).toBe(true)
    expect(await toggleBookmark('ayah', '1:1')).toBe(false)
    expect(await db.bookmarks.count()).toBe(0)
  })
})

describe('backup', () => {
  it('round-trips through JSON', async () => {
    await setFasting('2027-02-10', 'fasted')
    const text = JSON.stringify(await createBackup(defaultPreferences))
    await deleteAllData()
    await restoreBackup(parseBackup(text))
    expect((await db.fasting.get('2027-02-10'))?.status).toBe('fasted')
  })
  it('rejects bad files before writing', () => {
    expect(() => parseBackup('{}')).toThrow()
    expect(() => parseBackup(JSON.stringify({ app: 'ramadan-companion', schemaVersion: 1, tables: { fasting: [{ date: 'x', status: 'fasted' }] } }))).toThrow()
  })
})

describe('backup files that must not replace data', () => {
  const file = (tables: unknown) => JSON.stringify({ app: 'ramadan-companion', schemaVersion: 1, tables })
  it('rejects a file with no tables', () => {
    for (const tables of [{}, [], { other: [] }]) expect(() => parseBackup(file(tables))).toThrow()
  })
  it('rejects dates that do not exist', () => {
    for (const date of ['2027-02-30', '2027-99-99']) expect(() => parseBackup(file({ journal: [{ date, text: 'x' }] }))).toThrow()
  })
  it('still accepts a backup with only some tables', () => {
    expect(parseBackup(file({ journal: [{ date: '2027-02-10', text: 'x' }] })).tables.journal).toHaveLength(1)
  })
})
