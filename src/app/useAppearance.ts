import { useEffect } from 'react'
import { usePreferences, type TextSize } from '../stores/preferences'

const rootSize: Record<TextSize, string> = { normal: '100%', large: '112.5%', larger: '125%' }
const arabicScale: Record<TextSize, string> = { normal: '1', large: '1.2', larger: '1.4' }

/** Mirrors preferences onto <html>. */
export function useAppearance() {
  const { language, theme, textSize, arabicSize } = usePreferences()

  useEffect(() => {
    const root = document.documentElement
    root.lang = language
    root.style.fontSize = rootSize[textSize]
    root.style.setProperty('--arabic-scale', arabicScale[arabicSize])
  }, [language, textSize, arabicSize])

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
