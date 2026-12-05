import { motion, MotionConfig } from 'framer-motion'
import { Moon, ShieldCheck, Sun } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { moreItem, moreNav, sidebarGroups, tabNav } from '../../app/navigation'
import { useI18n } from '../../i18n'
import { usePreferences } from '../../stores/preferences'
import { cx } from '../ui/primitives'
import { Toaster } from '../ui/overlays'
import { AppNotices } from './AppNotices'
import { OfflineNotice } from './OfflineNotice'

export function AppShell() {
  const { t, tx } = useI18n()
  const { pathname } = useLocation()
  const update = usePreferences((s) => s.update)
  const main = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)
  // The reader hides the app navigation; it has its own top bar and player.
  const reading = /^\/quran\/(\d+|juz\/)/.test(pathname)
  const inMore = moreNav.some((i) => pathname.startsWith(i.path))

  // Move focus to the new page for keyboard and screen-reader users, but not on first load.
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  const toggleTheme = () => update({ theme: document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark' })

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}>
      <div className={cx('min-h-dvh', !reading && 'md:grid md:grid-cols-[15.5rem_minmax(0,1fr)]')}>
        {/* A button, not an anchor: "#main" would be read as a route by the hash router. */}
        <button type="button" onClick={() => main.current?.focus()} className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-40 focus:bg-surface focus:px-4 focus:py-2">
          {t.skipToContent}
        </button>

        <aside hidden={reading} aria-label={t.appName} className="night sticky top-0 hidden h-dvh flex-col overflow-y-auto py-6 md:[&:not([hidden])]:flex">
          <p className="px-6 font-display text-xl font-semibold">{t.appName}</p>
          <p className="px-6 text-xs text-night-muted">{tx('আপনার তথ্য আপনার ডিভাইসেই', 'Your data stays on your device')}</p>
          <nav aria-label={t.mainNav} className="mt-6 flex-1">
            {sidebarGroups.map((group, g) => (
              <ul key={g} className={cx('px-3', g > 0 && 'mt-3 border-t border-white/15 pt-3')}>
                {group.map(({ key, path, icon: Icon }) => (
                  <li key={key}>
                    <NavLink to={path} end={path === '/'} className={({ isActive }) => cx('relative flex min-h-11 items-center gap-3 rounded-md px-3', isActive ? 'font-semibold text-gold' : 'text-night-muted hover:text-on-night')}>
                      {({ isActive }) => (
                        <>
                          {isActive && <motion.span layoutId="side-active" className="absolute inset-0 rounded-md bg-white/10" />}
                          <Icon aria-hidden size={19} strokeWidth={1.6} className="relative" />
                          <span className="relative">{t.nav[key]}</span>
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            ))}
          </nav>
          <NavLink to="/privacy" className="mx-3 flex min-h-11 items-center gap-3 rounded-md px-3 text-night-muted hover:text-on-night">
            <ShieldCheck aria-hidden size={19} strokeWidth={1.6} />
            {tx('গোপনীয়তা', 'Privacy')}
          </NavLink>
          <button type="button" onClick={toggleTheme} className="mx-3 flex min-h-11 items-center gap-3 rounded-md px-3 text-night-muted hover:text-on-night">
            <Sun aria-hidden size={19} strokeWidth={1.6} className="hidden [[data-theme=dark]_&]:block" />
            <Moon aria-hidden size={19} strokeWidth={1.6} className="[[data-theme=dark]_&]:hidden" />
            {tx('থিম বদলান', 'Switch theme')}
          </button>
        </aside>

        <div className="min-w-0">
          <AppNotices />
          <OfflineNotice />
          <main ref={main} tabIndex={-1} className={cx('mx-auto max-w-[68rem] px-4 sm:px-6 md:px-10', reading ? 'pb-48 pt-0' : 'pb-32 pt-6 md:pb-16 md:pt-10')}>
            <Outlet />
          </main>
        </div>

        <nav hidden={reading} aria-label={t.mainNav} className="[&[hidden]]:!hidden fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
          {[...tabNav, moreItem].map(({ key, path, icon: Icon }) => (
            <NavLink key={key} to={path} end={path === '/'} className={({ isActive }) => cx('relative flex min-h-16 flex-col items-center justify-center text-xs', isActive || (key === 'more' && inMore) ? 'font-semibold text-ink' : 'text-muted')}>
              {({ isActive }) => (
                <>
                  {(isActive || (key === 'more' && inMore)) && <motion.span layoutId="tab-active" className="absolute top-1.5 h-8 w-14 rounded-full bg-wash" />}
                  <Icon aria-hidden size={20} strokeWidth={1.6} className="relative my-1" />
                  <span className="relative">{t.nav[key]}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <Toaster />
      </div>
    </MotionConfig>
  )
}
