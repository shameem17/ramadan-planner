import { useMemo } from 'react'
import { wallClock } from '../lib/timezone'
import { usePreferences, type Language } from '../stores/preferences'
import { bn } from './bn'
import { en } from './en'

const messages = { bn, en }
const locales: Record<Language, string> = { bn: 'bn-BD', en: 'en-GB' }

export function useI18n() {
  const language = usePreferences((s) => s.language)
  return useMemo(() => {
    const locale = locales[language]
    /** Localised digits without grouping (years must not read as 1,448). */
    const num = (n: number) => n.toLocaleString(locale, { useGrouping: false })
    return {
      t: messages[language],
      language,
      locale,
      num,
      tx: (bangla: string, english: string) => (language === 'en' ? english : bangla),
      /** Clock time in `timeZone` (the device's when omitted). A time that does not exist shows as a dash. */
      time: (d: Date, timeZone?: string) => {
        if (Number.isNaN(d.getTime())) return '—'
        const { hour, minute } = wallClock(d, timeZone)
        return `${num(hour % 12 || 12)}:${minute < 10 ? num(0) : ''}${num(minute)}`
      },
      date: (d: Date, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) => new Intl.DateTimeFormat(locale, options).format(d),
    }
  }, [language])
}
