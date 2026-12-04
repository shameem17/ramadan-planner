import { useEffect } from 'react'
import { usePreferences, type ReaderSize, type TextSize } from '../stores/preferences'

const rootSize: Record<TextSize, string> = { normal: '100%', large: '112.5%', larger: '125%' }
const arabicScale: Record<ReaderSize, string> = { small: '0.85', normal: '1', large: '1.2', larger: '1.4', huge: '1.7' }
const translationScale: Record<ReaderSize, string> = { small: '0.9', normal: '1', large: '1.15', larger: '1.3', huge: '1.5' }

/** Mirrors preferences onto <html>. */
export function useAppearance() {
  const { language, theme, textSize, arabicSize, translationSize } = usePreferences()

  useEffect(() => {
    const root = document.documentElement
    root.lang = language
    root.style.fontSize = rootSize[textSize]
    root.style.setProperty('--arabic-scale', arabicScale[arabicSize])
    root.style.setProperty('--translation-scale', translationScale[translationSize])
  }, [language, textSize, arabicSize, translationSize])

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || (theme === 'system' && query.matches)
      document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    }
    apply()
    query.addEventListener('change', apply)
    return () => query.removeEventListener('change', apply)
  }, [theme])
}
