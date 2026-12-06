import { fromDateKey } from '../lib/date'
import { sanitizePreferences, type Preferences } from '../stores/preferences'
import { db, DEED_TYPES, FAST_STATES, GOAL_METRICS, HABIT_AREAS, HABIT_KINDS, PRAYERS, SALAH_STATES } from './schema'

export const BACKUP_APP = 'ramadan-companion'
export const SCHEMA_VERSION = 1
/** Generous: years of daily notes. A file this app exports must always be restorable. */
export const MAX_BACKUP_BYTES = 50_000_000

type Row = Record<string, unknown>
type Check = (v: unknown) => boolean
const str: Check = (v) => typeof v === 'string' && v.length <= 20_000
const num: Check = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0
const bool: Check = (v) => typeof v === 'boolean'
/** A real civil date: "2027-02-30" is rejected. */
const date: Check = (v) => typeof v === 'string' && fromDateKey(v) !== null
const oneOf = (list: readonly string[]): Check => (v) => list.includes(v as string)
const opt = (check: Check): Check => (v) => v === undefined || check(v)
const strList: Check = (v) => Array.isArray(v) && v.length <= 500 && v.every(str)
const any: Check = (v) => v !== undefined

const shapes: Record<string, Record<string, Check>> = {
  fasting: { date, status: oneOf(FAST_STATES) },
  salah: { date, ...Object.fromEntries(PRAYERS.map((p) => [p, opt(oneOf(SALAH_STATES))])), taraweeh: opt(num), tahajjud: opt(bool) },
  quranLog: { date, pages: num, juz: opt(num), minutes: opt(num), listenMinutes: opt(num) },
  dailyWorship: { date, morning: opt(bool), evening: opt(bool), istighfar: opt(num), durood: opt(num), duaIds: opt(strList) },
  goodDeeds: { id: str, date, text: str, type: opt(oneOf(DEED_TYPES)) },
  habits: { id: str, title: str, kind: opt(oneOf(HABIT_KINDS)), target: opt(num), area: opt(oneOf(HABIT_AREAS)) },
  habitLog: { habitId: str, date, value: opt(num) },
  goals: { id: str, title: str, metric: oneOf(GOAL_METRICS), target: num, manual: num },
  journal: { date, text: str },
  plans: { date, text: str },
  bookmarks: { id: str, type: oneOf(['ayah', 'hadith', 'dua', 'favorite']), ref: str },
  meta: { key: str, value: any },
}

export interface Backup {
  app: typeof BACKUP_APP
  schemaVersion: number
  exportedAt: string
  preferences: Preferences
  tables: Record<string, Row[]>
}

export async function createBackup(preferences: Preferences): Promise<Backup> {
  const tables: Record<string, Row[]> = {}
  await db.transaction('r', db.tables, async () => {
    for (const name of Object.keys(shapes)) tables[name] = (await db.table(name).toArray()) as Row[]
  })
  return { app: BACKUP_APP, schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), preferences: sanitizePreferences(preferences), tables }
}

/** Validates everything before anything is written. Unknown fields are dropped. */
export function parseBackup(text: string): Backup {
  const data = JSON.parse(text) as Partial<Backup> | null
  if (!data || data.app !== BACKUP_APP || data.schemaVersion !== SCHEMA_VERSION || typeof data.tables !== 'object' || !data.tables) {
    throw new Error('not a backup')
  }
  // Restoring replaces everything, so a file that holds none of the tables must not pass as "0 records".
  const found = data.tables
  if (Array.isArray(found) || !Object.keys(shapes).some((name) => Array.isArray(found[name]))) throw new Error('no tables')
  const tables: Record<string, Row[]> = {}
  for (const [name, shape] of Object.entries(shapes)) {
    const rows: unknown = data.tables[name] ?? []
    if (!Array.isArray(rows)) throw new Error(name)
    tables[name] = rows.map((row: unknown) => {
      if (typeof row !== 'object' || row === null) throw new Error(name)
      const source = row as Row
      const clean: Row = { updatedAt: num(source.updatedAt) ? source.updatedAt : Date.now() }
      for (const [field, check] of Object.entries(shape)) {
        if (!check(source[field])) throw new Error(`${name}.${field}`)
        if (source[field] !== undefined) clean[field] = source[field]
      }
      return clean
    })
  }
  return { app: BACKUP_APP, schemaVersion: SCHEMA_VERSION, exportedAt: String(data.exportedAt ?? ''), preferences: sanitizePreferences(data.preferences), tables }
}

/** Replaces all personal data in one transaction. */
export async function restoreBackup(backup: Backup) {
  await db.transaction('rw', db.tables, async () => {
    for (const name of Object.keys(shapes)) {
      await db.table(name).clear()
      await db.table(name).bulkPut(backup.tables[name] ?? [])
    }
  })
}

export const countRecords = (backup: Backup) => Object.values(backup.tables).reduce((sum, rows) => sum + rows.length, 0)

export async function deleteAllData() {
  await db.transaction('rw', db.tables, async () => {
    for (const table of db.tables) await table.clear()
  })
}
