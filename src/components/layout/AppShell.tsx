import { useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { moreItem, primaryNav, secondaryNav, type NavItem } from '../../app/navigation'
import { useI18n } from '../../i18n'
import { OfflineNotice } from './OfflineNotice'

function RailLink({ item }: { item: NavItem }) {
  const { t } = useI18n()
  const Icon = item.icon
  return (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      className={({ isActive }) =>
        `flex min-h-11 items-center gap-3 border-l-2 px-5 ${isActive ? 'border-gold-ink font-semibold text-ink' : 'border-transparent text-muted hover:text-ink'}`
      }
    >
      <Icon aria-hidden size={18} strokeWidth={1.75} />
      {t.nav[item.key]}
    </NavLink>
  )
}

export function AppShell() {
  const { t } = useI18n()
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const previousPath = useRef(pathname)
  const inMore = secondaryNav.some((i) => pathname.startsWith(i.path))

  // Move focus to the new page for keyboard and screen-reader users, but not on first load.
  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    window.scrollTo(0, 0)
    main.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="min-h-dvh min-[900px]:grid min-[900px]:grid-cols-[14rem_1fr]">
      {/* A button, not an anchor: "#main" would be read as a route by the hash router. */}
      <button
        type="button"
        onClick={() => main.current?.focus()}
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-20 focus:bg-surface focus:px-4 focus:py-2"
      >
        {t.skipToContent}
      </button>

      <nav aria-label={t.mainNav} className="sticky top-0 hidden h-dvh flex-col border-r border-line py-6 min-[900px]:flex">
        <p className="mb-6 px-5 text-xl font-semibold">{t.appName}</p>
        {primaryNav.map((i) => <RailLink key={i.key} item={i} />)}
        <hr className="mx-5 my-3 border-line" />
        {secondaryNav.map((i) => <RailLink key={i.key} item={i} />)}
      </nav>

      <div className="min-w-0">
        <OfflineNotice />
        <main ref={main} tabIndex={-1} className="mx-auto max-w-[62rem] px-5 pb-28 pt-6 min-[900px]:px-10 min-[900px]:pb-12">
          <Outlet />
        </main>
      </div>

      <nav aria-label={t.mainNav} className="fixed inset-x-0 bottom-0 z-10 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] min-[900px]:hidden">
        {[...primaryNav, moreItem].map((i) => {
          const Icon = i.icon
          return (
            <NavLink
              key={i.key}
              to={i.path}
              end={i.path === '/'}
              className={({ isActive }) =>
                `flex min-h-16 flex-col items-center justify-center border-t-2 text-sm ${isActive || (i.key === 'more' && inMore) ? 'border-gold-ink font-semibold text-ink' : 'border-transparent text-muted'}`
              }
            >
              <Icon aria-hidden size={20} strokeWidth={1.75} />
              {t.nav[i.key]}
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
