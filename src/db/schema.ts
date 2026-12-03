import Dexie, { type EntityTable, type Table } from 'dexie'

export const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const
export type Prayer = (typeof PRAYERS)[number]
export const SALAH_STATES = ['onTime', 'jamaah', 'qada'] as const
export type SalahState = (typeof SALAH_STATES)[number]
export const FAST_STATES = ['fasted', 'notFasting', 'madeUp'] as const
export type FastState = (typeof FAST_STATES)[number]
export const GOAL_METRICS = ['fasting', 'salah', 'pages', 'deeds', 'manual'] as const
export type GoalMetric = (typeof GOAL_METRICS)[number]

export interface FastingRecord { date: string; status: FastState; updatedAt: number }
export type SalahRecord = { date: string; updatedAt: number; taraweeh?: number; tahajjud?: boolean } & Partial<Record<Prayer, SalahState>>
export interface QuranLog { date: string; pages: number; updatedAt: number }
export interface DailyWorship { date: string; morning?: boolean; evening?: boolean; istighfar?: number; durood?: number; updatedAt: number }
export interface GoodDeed { id: string; date: string; text: string; updatedAt: number }
export interface Habit { id: string; title: string; updatedAt: number }
export interface HabitLog { habitId: string; date: string; updatedAt: number }
export interface Goal { id: string; title: string; metric: GoalMetric; target: number; manual: number; updatedAt: number }
export interface JournalEntry { date: string; text: string; updatedAt: number }
export interface DayPlan { date: string; text: string; updatedAt: number }
export interface Bookmark { id: string; type: 'ayah' | 'hadith' | 'dua'; ref: string; updatedAt: number }
export interface Meta { key: string; value: unknown; updatedAt: number }

export type PersonalDb = Dexie & {
  fasting: EntityTable<FastingRecord, 'date'>
  salah: EntityTable<SalahRecord, 'date'>
  quranLog: EntityTable<QuranLog, 'date'>
  dailyWorship: EntityTable<DailyWorship, 'date'>
  goodDeeds: EntityTable<GoodDeed, 'id'>
  habits: EntityTable<Habit, 'id'>
  habitLog: Table<HabitLog, [string, string]>
  goals: EntityTable<Goal, 'id'>
  journal: EntityTable<JournalEntry, 'date'>
  plans: EntityTable<DayPlan, 'date'>
  bookmarks: EntityTable<Bookmark, 'id'>
  meta: EntityTable<Meta, 'key'>
}

export const db = new Dexie('ramadan-personal') as PersonalDb
db.version(1).stores({
  fasting: '&date', salah: '&date', quranLog: '&date', dailyWorship: '&date', goodDeeds: '&id, date',
  habits: '&id', habitLog: '[habitId+date], date', goals: '&id', journal: '&date', plans: '&date',
  bookmarks: '&id, type', meta: '&key',
})
