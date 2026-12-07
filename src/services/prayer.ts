import { CalculationMethod, Coordinates, HighLatitudeRule, Madhab as AdhanMadhab, PrayerTimes, Qibla } from 'adhan'
import { addDays, hijriCalendar, RAMADAN, toHijri } from '../lib/date'
import { civilDate } from '../lib/timezone'
import type { CalcMethod, Madhab } from '../stores/preferences'

export interface Place { name: string; nameEn: string; lat: number; lng: number; timeZone: string }
const place = (name: string, nameEn: string, lat: number, lng: number, timeZone = 'Asia/Dhaka'): Place => ({ name, nameEn, lat, lng, timeZone })

/** One-tap cities. Any other city comes from the bundled list (services/cities). The first is the default. */
export const PLACES = [
  place('ঢাকা', 'Dhaka', 23.8103, 90.4125), place('চট্টগ্রাম', 'Chattogram', 22.3569, 91.7832), place('রাজশাহী', 'Rajshahi', 24.3745, 88.6042),
  place('খুলনা', 'Khulna', 22.8456, 89.5403), place('বরিশাল', 'Barishal', 22.701, 90.3535), place('সিলেট', 'Sylhet', 24.8949, 91.8687),
  place('রংপুর', 'Rangpur', 25.7439, 89.2752), place('ময়মনসিংহ', 'Mymensingh', 24.7471, 90.4203), place('কুমিল্লা', 'Cumilla', 23.4607, 91.1809),
  place('কক্সবাজার', "Cox's Bazar", 21.4272, 92.0058), place('কলকাতা', 'Kolkata', 22.5726, 88.3639, 'Asia/Kolkata'),
  place('মক্কা', 'Makkah', 21.4225, 39.8262, 'Asia/Riyadh'), place('মদিনা', 'Madinah', 24.4672, 39.6111, 'Asia/Riyadh'),
  place('দুবাই', 'Dubai', 25.2048, 55.2708, 'Asia/Dubai'), place('কুয়ালালামপুর', 'Kuala Lumpur', 3.139, 101.6869, 'Asia/Kuala_Lumpur'),
  place('লন্ডন', 'London', 51.5074, -0.1278, 'Europe/London'), place('নিউ ইয়র্ক', 'New York', 40.7128, -74.006, 'America/New_York'),
]

export const TIME_KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const
export type TimeKey = (typeof TIME_KEYS)[number]
/** Personal minutes added to each calculated time, e.g. to match the local mosque timetable. */
export type PrayerOffsets = Record<TimeKey, number>
export const MAX_PRAYER_OFFSET = 30
export const NO_OFFSETS: PrayerOffsets = { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 }
export const TIME_NAMES: Record<TimeKey, [string, string]> = {
  fajr: ['ফজর', 'Fajr'], sunrise: ['সূর্যোদয়', 'Sunrise'], dhuhr: ['জোহর', 'Dhuhr'], asr: ['আসর', 'Asr'], maghrib: ['মাগরিব', 'Maghrib'], isha: ['ইশা', 'Isha'],
}
/** Sunrise ends Fajr; it is not a prayer, so it is never the "next prayer". */
export const PRAYER_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const
export type PrayerKey = (typeof PRAYER_KEYS)[number]

/** Umm al-Qura widens the Isha interval from 90 to 120 minutes in Ramadan; Adhan leaves that to the caller. */
const UMM_AL_QURA_RAMADAN_EXTRA = 30

const isRamadan = (date: Date, hijriOffset: number) => hijriCalendar !== null && toHijri(date, hijriOffset).month === RAMADAN

/** The exact Adhan parameters used, so the screen can show what the numbers come from. */
export function calculationParameters(date: Date, at: Place, method: CalcMethod, madhab: Madhab, hijriOffset = 0, offsets: PrayerOffsets = NO_OFFSETS) {
  const params = CalculationMethod[method]()
  params.madhab = madhab === 'hanafi' ? AdhanMadhab.Hanafi : AdhanMadhab.Shafi
  params.highLatitudeRule = HighLatitudeRule.recommended(new Coordinates(at.lat, at.lng))
  if (method === 'UmmAlQura' && isRamadan(date, hijriOffset)) params.adjustments.isha = UMM_AL_QURA_RAMADAN_EXTRA
  for (const key of TIME_KEYS) params.adjustments[key] += offsets[key]
  return params
}

/**
 * Times for a civil date at the place (see lib/timezone `civilDate`). A time that does not occur
 * (polar day or night) is an invalid Date.
 */
export function prayerTimes(date: Date, at: Place, method: CalcMethod, madhab: Madhab, hijriOffset = 0, offsets: PrayerOffsets = NO_OFFSETS): Record<TimeKey, Date> {
  const params = calculationParameters(date, at, method, madhab, hijriOffset, offsets)
  const compute = (day: Date) => new PrayerTimes(new Coordinates(at.lat, at.lng), day, params)
  let t = compute(date)
  /*
   * Adhan works from the longitude's solar day. Beside the date line the clock can be a day ahead of
   * or behind it (Kiritimati is UTC+14 at 157° west), so ask for the neighbouring day instead.
   */
  if (!Number.isNaN(t.dhuhr.getTime())) {
    const got = civilDate(t.dhuhr, at.timeZone)
    const drift = Math.round((got.getTime() - addDays(date, 0).getTime()) / 86_400_000)
    if (drift) t = compute(addDays(date, -drift))
  }
  return { fajr: t.fajr, sunrise: t.sunrise, dhuhr: t.dhuhr, asr: t.asr, maghrib: t.maghrib, isha: t.isha }
}

export interface Moment<K extends TimeKey = TimeKey> { key: K; at: Date }

/**
 * First occurrence of any of `keys` after `now`. Yesterday is included because at high latitudes
 * Isha can fall after midnight. Null when none occurs (polar regions).
 */
export function nextOf<K extends TimeKey>(keys: readonly K[], now: Date, at: Place, method: CalcMethod, madhab: Madhab, hijriOffset = 0, offsets: PrayerOffsets = NO_OFFSETS): Moment<K> | null {
  const today = civilDate(now, at.timeZone)
  let best: Moment<K> | null = null
  for (const shift of [-1, 0, 1, 2]) {
    const times = prayerTimes(addDays(today, shift), at, method, madhab, hijriOffset, offsets)
    for (const key of keys) {
      // Comparisons with an invalid Date are false, so missing times are skipped.
      if (times[key] > now && (!best || times[key] < best.at)) best = { key, at: times[key] }
    }
  }
  return best
}

export const nextPrayer = (now: Date, at: Place, method: CalcMethod, madhab: Madhab, hijriOffset = 0, offsets: PrayerOffsets = NO_OFFSETS) =>
  nextOf(PRAYER_KEYS, now, at, method, madhab, hijriOffset, offsets)

/** Degrees clockwise from true north (not magnetic north). */
export const qiblaBearing = (at: Place) => Qibla(new Coordinates(at.lat, at.lng))

/** Great-circle distance to the Kaaba in kilometres. */
export function kaabaDistanceKm(at: Place): number {
  const rad = Math.PI / 180
  const lat = 21.4225241, lng = 39.8261818
  const a = Math.sin(((lat - at.lat) * rad) / 2) ** 2 + Math.cos(at.lat * rad) * Math.cos(lat * rad) * Math.sin(((lng - at.lng) * rad) / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(a))
}
