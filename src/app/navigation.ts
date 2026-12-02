import { BookMarked, BookOpen, CalendarCheck, ChartNoAxesColumn, Clock, Ellipsis, HandHeart, House, Settings, type LucideIcon } from 'lucide-react'
import type { Messages } from '../i18n/bn'

export type NavKey = keyof Messages['nav']

export interface NavItem {
  key: NavKey
  path: string
  icon: LucideIcon
}

const item = (key: NavKey, path: string, icon: LucideIcon): NavItem => ({ key, path, icon })

export const primaryNav = [
  item('home', '/', House),
  item('planner', '/planner', CalendarCheck),
  item('quran', '/quran', BookOpen),
  item('prayer', '/prayer', Clock),
]

export const secondaryNav = [
  item('hadith', '/hadith', BookMarked),
  item('duas', '/duas', HandHeart),
  item('progress', '/progress', ChartNoAxesColumn),
  item('settings', '/settings', Settings),
]

export const moreItem = item('more', '/more', Ellipsis)
