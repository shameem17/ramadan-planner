import { createHashRouter, Link, RouterProvider } from 'react-router'
import { AppShell } from '../components/layout/AppShell'
import { PageHeader } from '../components/ui/PageHeader'
import { HomePage } from '../features/home/HomePage'
import { ComingSoonPage, type PlannedFeature } from '../features/placeholder/ComingSoonPage'
import { MorePage } from '../features/placeholder/MorePage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { useI18n } from '../i18n'
import { useAppearance } from './useAppearance'

const planned: PlannedFeature[] = ['planner', 'quran', 'prayer', 'hadith', 'duas', 'progress']

function NotFound() {
  const { t } = useI18n()
  return (
    <>
      <PageHeader title={t.notFound} />
      <Link to="/" className="text-gold-ink underline underline-offset-4">{t.comingSoon.back}</Link>
    </>
  )
}

const router = createHashRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/settings', element: <SettingsPage /> },
      { path: '/more', element: <MorePage /> },
      ...planned.map((feature) => ({ path: `/${feature}`, element: <ComingSoonPage key={feature} feature={feature} /> })),
      { path: '*', element: <NotFound /> },
    ],
  },
])

export function App() {
  useAppearance()
  return <RouterProvider router={router} />
}
