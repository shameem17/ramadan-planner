import { useEffect } from 'react'
import { setMeta } from '../../db/repo'
import { parseRef } from './logic'

/**
 * Saves the ayah at the reading line once it has stayed there for about two seconds,
 * so passing by while scrolling does not move the saved place.
 */
export function useReadingPosition() {
  useEffect(() => {
    let candidate = ''
    let saved = ''
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible' || document.querySelector('dialog[open]')) return
      const line = window.innerHeight * 0.35
      const atLine = [...document.querySelectorAll<HTMLElement>('[data-ayah]')].find((el) => el.getBoundingClientRect().bottom > line)
      const key = atLine?.dataset.ayah ?? ''
      if (key && key === candidate && key !== saved) {
        const ref = parseRef(key)
        if (ref) {
          saved = key
          void setMeta('lastRead', ref)
        }
      }
      candidate = key
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])
}
