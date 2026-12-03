import { BookOpen, CalendarDays, ChartNoAxesColumn, Clock3, Ellipsis, HandHeart, House, LibraryBig, ListChecks, Settings, type LucideIcon } from 'lucide-react'
import type { Messages } from '../i18n/bn'

export type NavKey = keyof Messages['nav']
export interface NavItem { key: NavKey; path: string; icon: LucideIcon }
const item = (key: NavKey, path: string, icon: LucideIcon): NavItem => ({ key, path, icon })

const home = item('home', '/', House)
const planner = item('planner', '/planner', CalendarDays)
const tracker = item('tracker', '/tracker', ListChecks)
const quran = item('quran', '/quran', BookOpen)
const hadith = item('hadith', '/hadith', LibraryBig)
const duas = item('duas', '/duas', HandHeart)
const prayer = item('prayer', '/prayer', Clock3)
const progress = item('progress', '/progress', ChartNoAxesColumn)
const settings = item('settings', '/settings', Settings)

/** Sidebar groups: today's practice, reading, review. */
export const sidebarGroups = [[home, tracker, planner, prayer], [quran, hadith, duas], [progress, settings]]
export const tabNav = [home, tracker, quran, prayer]
export const moreNav = [planner, hadith, duas, progress, settings]
export const moreItem = item('more', '/more', Ellipsis)
