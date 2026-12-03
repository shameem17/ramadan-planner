import { CalculationMethod, Coordinates, Madhab as AdhanMadhab, PrayerTimes, Qibla } from 'adhan'
import type { CalcMethod, Madhab } from '../stores/preferences'

export interface Place { name: string; nameEn: string; lat: number; lng: number }
const place = (name: string, nameEn: string, lat: number, lng: number): Place => ({ name, nameEn, lat, lng })
export const PLACES = [
  place('ঢাকা', 'Dhaka', 23.8103, 90.4125), place('চট্টগ্রাম', 'Chattogram', 22.3569, 91.7832), place('রাজশাহী', 'Rajshahi', 24.3745, 88.6042),
  place('খুলনা', 'Khulna', 22.8456, 89.5403), place('বরিশাল', 'Barishal', 22.701, 90.3535), place('সিলেট', 'Sylhet', 24.8949, 91.8687),
  place('রংপুর', 'Rangpur', 25.7439, 89.2752), place('ময়মনসিংহ', 'Mymensingh', 24.7471, 90.4203), place('কুমিল্লা', 'Cumilla', 23.4607, 91.1809),
  place('কক্সবাজার', "Cox's Bazar", 21.4272, 92.0058), place('কলকাতা', 'Kolkata', 22.5726, 88.3639),
]

export const TIME_KEYS = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const
export type TimeKey = (typeof TIME_KEYS)[number]
export const TIME_NAMES: Record<TimeKey, [string, string]> = {
  fajr: ['ফজর', 'Fajr'], sunrise: ['সূর্যোদয়', 'Sunrise'], dhuhr: ['জোহর', 'Dhuhr'], asr: ['আসর', 'Asr'], maghrib: ['মাগরিব', 'Maghrib'], isha: ['ইশা', 'Isha'],
}

export function prayerTimes(date: Date, at: Place, method: CalcMethod, madhab: Madhab): Record<TimeKey, Date> {
  const params = CalculationMethod[method]()
  params.madhab = madhab === 'hanafi' ? AdhanMadhab.Hanafi : AdhanMadhab.Shafi
  const t = new PrayerTimes(new Coordinates(at.lat, at.lng), date, params)
  return { fajr: t.fajr, sunrise: t.sunrise, dhuhr: t.dhuhr, asr: t.asr, maghrib: t.maghrib, isha: t.isha }
}

export const qiblaBearing = (at: Place) => Qibla(new Coordinates(at.lat, at.lng))

/** The next of the six times after `now`, rolling over to tomorrow's Fajr. */
export function nextTime(now: Date, at: Place, method: CalcMethod, madhab: Madhab): { key: TimeKey; at: Date } {
  const today = prayerTimes(now, at, method, madhab)
  const key = TIME_KEYS.find((k) => today[k] > now)
  if (key) return { key, at: today[key] }
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12)
  return { key: 'fajr', at: prayerTimes(tomorrow, at, method, madhab).fajr }
}
