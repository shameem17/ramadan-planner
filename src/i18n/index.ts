import { usePreferences, type Language } from '../stores/preferences'
import { bn } from './bn'
import { en } from './en'

const messages = { bn, en }
const locales: Record<Language, string> = { bn: 'bn-BD', en: 'en-GB' }

export function useI18n() {
  const language = usePreferences((s) => s.language)
  const locale = locales[language]
  return {
    t: messages[language],
    language,
    locale,
    /** Localised digits without grouping (years must not read as 1,448). */
    num: (n: number) => n.toLocaleString(locale, { useGrouping: false, signDisplay: 'auto' }),
  }
}
