import type { FastState, GoalMetric } from '../../db/schema'
import type { VoluntaryItem } from '../tracker/logic'

type Pair = [string, string]

export const ITEM_NAMES: Record<VoluntaryItem, Pair> = {
  taraweeh: ['তারাবিহ', 'Taraweeh'], tahajjud: ['তাহাজ্জুদ', 'Tahajjud'], quranRead: ['কুরআন পাঠ', 'Quran reading'], quranListen: ['তিলাওয়াত শোনা', 'Quran listening'],
  morning: ['সকালের আজকার', 'Morning adhkar'], evening: ['সন্ধ্যার আজকার', 'Evening adhkar'], istighfar: ['ইস্তিগফার', 'Istighfar'], durood: ['দরুদ', 'Durood'],
  dua: ['দোয়া', 'Duas'], deeds: ['সদকা ও ভালো কাজ', 'Sadaqah and deeds'],
}

export const FAST_LABELS: Record<FastState | 'none', Pair> = {
  fasted: ['রোজা রেখেছি', 'Fasted'], madeUp: ['কাজা আদায়', 'Made up'], notFasting: ['রাখিনি', 'Not fasting'], none: ['লেখা হয়নি', 'Not recorded'],
}

export const SALAH_LABELS: Record<'jamaah' | 'onTime' | 'qada' | 'none', Pair> = {
  jamaah: ['জামাতে', 'Jamaah'], onTime: ['ওয়াক্তে', 'On time'], qada: ['কাজা', 'Qada'], none: ['লেখা হয়নি', 'Not recorded'],
}

export const METRIC_NOTES: Record<GoalMetric, Pair> = {
  fasting: ['এই সময়কালের রোজা (কাজা আদায়সহ)', 'Fasts in this period (including made up)'],
  salah: ['এই সময়কালের লেখা ওয়াক্ত', 'Prayers recorded in this period'],
  pages: ['এই সময়কালের কুরআনের পৃষ্ঠা', 'Quran pages in this period'],
  deeds: ['এই সময়কালের সদকা ও ভালো কাজ', 'Sadaqah and deeds in this period'],
  manual: ['নিজে গোনা; তারিখ অনুযায়ী ভাগ হয় না', 'Counted by you; not split by date'],
}
