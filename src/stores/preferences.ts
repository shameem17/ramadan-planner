import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { RECITER_IDS, type ReciterId } from '../services/audio'
import { MAX_HIJRI_OFFSET, MIN_HIJRI_OFFSET } from '../lib/date'
import { MAX_PRAYER_OFFSET, NO_OFFSETS, TIME_KEYS, type PrayerOffsets } from '../services/prayer'

export const LANGUAGES = ['bn', 'en'] as const
export const THEMES = ['system', 'light', 'dark'] as const
export const TEXT_SIZES = ['normal', 'large', 'larger'] as const

export const READER_SIZES = ['small', 'normal', 'large', 'larger', 'huge'] as const
export const SPEEDS = [0.75, 1, 1.25, 1.5] as const
/** Plays per ayah; 0 repeats until stopped. */
export const REPEATS = [1, 2, 3, 5, 0] as const

export const CALC_METHODS = ['Karachi', 'MuslimWorldLeague', 'UmmAlQura', 'Egyptian', 'Dubai', 'Qatar', 'Kuwait', 'MoonsightingCommittee', 'Singapore', 'Turkey', 'Tehran', 'NorthAmerica'] as const
export const MADHABS = ['hanafi', 'shafi'] as const

export type CalcMethod = (typeof CALC_METHODS)[number]
export type Madhab = (typeof MADHABS)[number]
export type Language = (typeof LANGUAGES)[number]
export type Theme = (typeof THEMES)[number]
export type TextSize = (typeof TEXT_SIZES)[number]

export type ReaderSize = (typeof READER_SIZES)[number]
export type Speed = (typeof SPEEDS)[number]
export type Repeat = (typeof REPEATS)[number]

export interface Preferences {
  language: Language
  theme: Theme
  textSize: TextSize
  arabicSize: ReaderSize
  translationSize: ReaderSize
  reciter: ReciterId
  speed: Speed
  repeat: Repeat
  hijriOffset: number
  /** Advance the shown Hijri date at Maghrib instead of midnight. */
  hijriAtMaghrib: boolean
  calcMethod: CalcMethod
  madhab: Madhab
  /** Minutes added to each calculated time. */
  prayerOffsets: PrayerOffsets
  /** Local magnetic declination in whole degrees, east positive; used by the live compass only. */
  declination: number
  showTranslation: boolean
}

export const defaultPreferences: Preferences = {
  language: 'bn',
  theme: 'system',
  textSize: 'normal',
  arabicSize: 'normal',
  translationSize: 'normal',
  reciter: 'ar.alafasy',
  speed: 1,
  repeat: 1,
  hijriOffset: 0,
  hijriAtMaghrib: false,
  calcMethod: 'Karachi',
  madhab: 'hanafi',
  prayerOffsets: NO_OFFSETS,
  declination: 0,
  showTranslation: true,
}

const oneOf = <T extends string | number>(options: readonly T[], value: unknown, fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback

/** Stored data is untrusted: it may be hand-edited or from an older version. */
function sanitizeOffsets(input: unknown): PrayerOffsets {
  const raw = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>
  const out = { ...NO_OFFSETS }
  for (const key of TIME_KEYS) {
    const v = raw[key]
    if (typeof v === 'number' && Number.isInteger(v) && Math.abs(v) <= MAX_PRAYER_OFFSET) out[key] = v
  }
  return out
}

export function sanitizePreferences(input: unknown): Preferences {
  const raw = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>
  const d = defaultPreferences
  const offset = raw.hijriOffset
  return {
    language: oneOf(LANGUAGES, raw.language, d.language),
    theme: oneOf(THEMES, raw.theme, d.theme),
    textSize: oneOf(TEXT_SIZES, raw.textSize, d.textSize),
    arabicSize: oneOf(READER_SIZES, raw.arabicSize, d.arabicSize),
    translationSize: oneOf(READER_SIZES, raw.translationSize, d.translationSize),
    reciter: oneOf(RECITER_IDS, raw.reciter, d.reciter),
    speed: oneOf<Speed>(SPEEDS, raw.speed, d.speed),
    repeat: oneOf<Repeat>(REPEATS, raw.repeat, d.repeat),
    calcMethod: oneOf(CALC_METHODS, raw.calcMethod, d.calcMethod),
    madhab: oneOf(MADHABS, raw.madhab, d.madhab),
    prayerOffsets: sanitizeOffsets(raw.prayerOffsets),
    declination: typeof raw.declination === 'number' && Number.isInteger(raw.declination) && Math.abs(raw.declination) <= 40 ? raw.declination : d.declination,
    showTranslation: typeof raw.showTranslation === 'boolean' ? raw.showTranslation : d.showTranslation,
    hijriAtMaghrib: typeof raw.hijriAtMaghrib === 'boolean' ? raw.hijriAtMaghrib : d.hijriAtMaghrib,
    hijriOffset:
      typeof offset === 'number' && Number.isInteger(offset) && offset >= MIN_HIJRI_OFFSET && offset <= MAX_HIJRI_OFFSET
        ? offset
        : d.hijriOffset,
  }
}

export const PREFERENCES_KEY = 'rc-preferences'

interface PreferencesState extends Preferences {
  update: (patch: Partial<Preferences>) => void
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      ...defaultPreferences,
      update: (patch) => set(patch),
    }),
    {
      name: PREFERENCES_KEY,
      version: 1,
      merge: (stored, current) => ({ ...current, ...sanitizePreferences(stored) }),
    },
  ),
)

/*
 * Every save writes the whole object, so a tab with old values would undo a choice made in another
 * tab. Re-read when another tab saves. (A removed key is a reset, handled in db/reset.)
 */
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === PREFERENCES_KEY && event.newValue !== null) void usePreferences.persist.rehydrate()
  })
}
