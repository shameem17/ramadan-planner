import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MAX_HIJRI_OFFSET, MIN_HIJRI_OFFSET } from '../lib/date'

export const LANGUAGES = ['bn', 'en'] as const
export const THEMES = ['system', 'light', 'dark'] as const
export const TEXT_SIZES = ['normal', 'large', 'larger'] as const

export const CALC_METHODS = ['Karachi', 'MuslimWorldLeague', 'UmmAlQura', 'Egyptian', 'Dubai', 'Singapore', 'NorthAmerica'] as const
export const MADHABS = ['hanafi', 'shafi'] as const

export type CalcMethod = (typeof CALC_METHODS)[number]
export type Madhab = (typeof MADHABS)[number]
export type Language = (typeof LANGUAGES)[number]
export type Theme = (typeof THEMES)[number]
export type TextSize = (typeof TEXT_SIZES)[number]

export interface Preferences {
  language: Language
  theme: Theme
  textSize: TextSize
  arabicSize: TextSize
  hijriOffset: number
  calcMethod: CalcMethod
  madhab: Madhab
  showTranslation: boolean
}

export const defaultPreferences: Preferences = {
  language: 'bn',
  theme: 'system',
  textSize: 'normal',
  arabicSize: 'normal',
  hijriOffset: 0,
  calcMethod: 'Karachi',
  madhab: 'hanafi',
  showTranslation: true,
}

const oneOf = <T extends string>(options: readonly T[], value: unknown, fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback

/** Stored data is untrusted: it may be hand-edited or from an older version. */
export function sanitizePreferences(input: unknown): Preferences {
  const raw = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>
  const d = defaultPreferences
  const offset = raw.hijriOffset
  return {
    language: oneOf(LANGUAGES, raw.language, d.language),
    theme: oneOf(THEMES, raw.theme, d.theme),
    textSize: oneOf(TEXT_SIZES, raw.textSize, d.textSize),
    arabicSize: oneOf(TEXT_SIZES, raw.arabicSize, d.arabicSize),
    calcMethod: oneOf(CALC_METHODS, raw.calcMethod, d.calcMethod),
    madhab: oneOf(MADHABS, raw.madhab, d.madhab),
    showTranslation: typeof raw.showTranslation === 'boolean' ? raw.showTranslation : d.showTranslation,
    hijriOffset:
      typeof offset === 'number' && Number.isInteger(offset) && offset >= MIN_HIJRI_OFFSET && offset <= MAX_HIJRI_OFFSET
        ? offset
        : d.hijriOffset,
  }
}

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
      name: 'rc-preferences',
      version: 1,
      merge: (stored, current) => ({ ...current, ...sanitizePreferences(stored) }),
    },
  ),
)
