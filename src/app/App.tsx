import { lazy, Suspense } from 'react'
import { createHashRouter, Link, RouterProvider } from 'react-router'
import { AppShell } from '../components/layout/AppShell'
import { PageHeader } from '../components/ui/PageHeader'
import { buttonClass, Loading } from '../components/ui/primitives'
import { DuasPage } from '../features/duas/DuasPage'
import { HadithBookPage, HadithPage, HadithSectionPage } from '../features/hadith/HadithPage'
import { EncBrowsePage, EncEntryPage, HadithSearchPage } from '../features/hadith/EncPages'
import { HomePage } from '../features/home/HomePage'
import { MorePage } from '../features/more/MorePage'
import { PlannerPage } from '../features/planner/PlannerPage'
import { PrayerPage } from '../features/prayer/PrayerPage'
import { PrivacyPage } from '../features/privacy/PrivacyPage'
import { QuranPage } from '../features/quran/QuranPage'
import { KhatamPage } from '../features/quran/KhatamPage'
import { JuzPage, ReaderPage } from '../features/quran/ReaderPage'
import { SettingsPage } from '../features/settings/SettingsPage'
import { TrackerPage } from '../features/tracker/TrackerPage'
import { useI18n } from '../i18n'
import { RouteError } from './RouteError'
import { useAppearance } from './useAppearance'

// Recharts is only needed here.
const ProgressPage = lazy(() => import('../features/progress/ProgressPage'))
const ReportPage = lazy(() => import('../features/progress/ReportPage'))

function NotFound() {
  const { tx } = useI18n()
  return (
    <>
      <PageHeader title={tx('পাতাটি পাওয়া যায়নি', 'Page not found')} />
      <Link to="/" className={buttonClass()}>{tx('আজকের পাতায় ফিরুন', 'Back to Today')}</Link>
    </>
  )
}

const router = createHashRouter([
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/planner', element: <PlannerPage /> },
      { path: '/tracker/:date?', element: <TrackerPage /> },
      { path: '/quran', element: <QuranPage /> },
      { path: '/quran/khatam', element: <KhatamPage /> },
      { path: '/quran/juz/:juz', element: <JuzPage /> },
      { path: '/quran/:surah', element: <ReaderPage /> },
      { path: '/hadith', element: <HadithPage /> },
      { path: '/hadith/search', element: <HadithSearchPage /> },
      { path: '/hadith/enc', element: <EncBrowsePage /> },
      { path: '/hadith/enc/:id', element: <EncEntryPage /> },
      { path: '/hadith/:book', element: <HadithBookPage /> },
      { path: '/hadith/:book/:section', element: <HadithSectionPage /> },
      { path: '/duas', element: <DuasPage /> },
      { path: '/prayer', element: <PrayerPage /> },
      { path: '/progress', element: <Suspense fallback={<Loading />}><ProgressPage /></Suspense> },
      { path: '/progress/report', element: <Suspense fallback={<Loading />}><ReportPage /></Suspense> },
      { path: '/settings', element: <SettingsPage /> },
      { path: '/privacy', element: <PrivacyPage /> },
      { path: '/more', element: <MorePage /> },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export function App() {
  useAppearance()
  return <RouterProvider router={router} />
}
