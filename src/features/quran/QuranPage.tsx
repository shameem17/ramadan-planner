import { useLiveQuery } from 'dexie-react-hooks'
import { Star, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { PageHeader } from '../../components/ui/PageHeader'
import { Bar, buttonClass, EmptyState, IconButton, Loading, Section } from '../../components/ui/primitives'
import { Segmented } from '../../components/ui/Segmented'
import { useBookmarks } from '../../components/ui/TextActions'
import { toggleBookmark } from '../../db/repo'
import type { Bookmark } from '../../db/schema'
import { useI18n } from '../../i18n'
import { toDateKey } from '../../lib/date'
import { searchForm } from '../../lib/text'
import { cachedKeys } from '../../services/content'
import { isBundled, surahs } from '../../services/quran'
import { juzSegments, khatamToday, parseRef, TOTAL_PAGES } from './logic'
import { useKhatam, useLastRead } from './useQuranData'

const TABS = ['surahs', 'juz', 'saved'] as const

export function QuranPage() {
  const { tx, num } = useI18n()
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((t) => t === params.get('t')) ?? 'surahs'
  const lastRead = useLastRead()
  const khatam = useKhatam()
  const plan = khatam ? khatamToday(khatam, toDateKey(new Date())) : null
  const last = lastRead && surahs[lastRead.surah - 1]

  return (
    <>
      <PageHeader title={tx('কুরআন', 'Quran')} sub={tx('১১৪টি সূরা, বাংলা অনুবাদ ও তিলাওয়াত', '114 surahs with Bengali translation and recitation')} />
      <div className="night mb-8 grid grid-cols-1 gap-5 rounded-lg p-5 sm:grid-cols-2 sm:p-7">
        <div>
          <p className="text-night-muted">{tx('যেখানে থেমেছিলেন', 'Where you stopped')}</p>
          <p className="font-display text-2xl">{last ? `${last.bn}, ${tx('আয়াত', 'ayah')} ${num(lastRead.ayah)}` : tx('এখনো পড়া শুরু হয়নি', 'Nothing read yet')}</p>
          <Link to={last ? `/quran/${last.id}?ayah=${lastRead.ayah}` : '/quran/1'} className="mt-3 inline-flex min-h-11 items-center rounded-md bg-gold px-4 font-semibold text-[#14231f]">{last ? tx('চালিয়ে যান', 'Continue') : tx('শুরু করুন', 'Start')}</Link>
        </div>
        <div className="self-center">
          <p className="text-night-muted">{tx('খতম পরিকল্পনা', 'Khatam plan')}</p>
          {khatam && plan ? (
            <>
              <p className="mb-2 font-display text-2xl">{num(khatam.done)} / {num(TOTAL_PAGES)} {tx('পৃষ্ঠা', 'pages')}</p>
              <Bar onNight value={khatam.done / TOTAL_PAGES} label={tx('খতমের অগ্রগতি', 'Khatam progress')} />
            </>
          ) : <p className="font-display text-2xl">{tx('কোনো পরিকল্পনা নেই', 'No plan yet')}</p>}
          <Link to="/quran/khatam" className="inline-flex min-h-11 items-center text-gold underline underline-offset-4">{khatam ? tx('আজকের অংশ দেখুন', "See today's portion") : tx('পরিকল্পনা করুন', 'Make a plan')}</Link>
        </div>
      </div>
      <div className="mb-5 max-w-md">
        <Segmented legend={tx('দেখুন', 'View')} hideLegend value={tab} onChange={(t) => setParams(t === 'surahs' ? {} : { t }, { replace: true })}
          options={[{ value: 'surahs', label: tx('সূরা', 'Surahs') }, { value: 'juz', label: tx('পারা', 'Juz') }, { value: 'saved', label: tx('সংরক্ষিত', 'Saved') }]} />
      </div>
      {tab === 'surahs' ? <SurahList /> : tab === 'juz' ? <JuzList /> : <Saved />}
    </>
  )
}

function Number8({ n }: { n: number }) {
  const { num } = useI18n()
  return (
    <span aria-hidden className="relative grid size-10 shrink-0 place-items-center">
      <span className="absolute inset-1.5 border border-gold-ink/60" /><span className="absolute inset-1.5 rotate-45 border border-gold-ink/60" />
      <span className="relative text-sm">{num(n)}</span>
    </span>
  )
}

function SurahList() {
  const { tx, num } = useI18n()
  const [query, setQuery] = useState('')
  const cache = useLiveQuery(() => cachedKeys(), []) ?? []
  const digits = searchForm(query)
  const norm = (s: string) => searchForm(s).replace(/[-\s]/g, '')
  const list = surahs.filter((s) => !digits || String(s.id) === digits || norm(s.bn).includes(norm(digits)) || s.arabic.includes(digits))
  return (
    <>
      <input type="search" className="field mb-4 max-w-sm" aria-label={tx('সূরা খুঁজুন', 'Search surahs')} placeholder={tx('সূরার নাম বা নম্বর', 'Surah name or number')} value={query} onChange={(e) => setQuery(e.target.value)} />
      {list.length === 0 ? <p>{tx('এই নামে কোনো সূরা পাওয়া যায়নি।', 'No surah matches.')}</p> : (
        <ol className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s) => (
            <li key={s.id} className="border-b border-line">
              <Link to={`/quran/${s.id}`} className="group flex min-h-18 items-center gap-3 py-2">
                <Number8 n={s.id} />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold group-hover:text-gold-ink">{s.bn}</span>
                  <span className="block text-xs text-muted">{num(s.count)} {tx('আয়াত', 'ayahs')}, {s.meccan ? tx('মাক্কি', 'Meccan') : tx('মাদানি', 'Medinan')}{(isBundled(s.id) || cache.includes(`quran2:${s.id}`)) && tx(', অফলাইনে', ', offline')}</span>
                </span>
                <span lang="ar" dir="rtl" className="font-arabic text-2xl">{s.arabic}</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}

function JuzList() {
  const { tx, num } = useI18n()
  return (
    <ol className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 30 }, (_, i) => {
        const segments = juzSegments(i + 1)
        const first = segments[0]!, end = segments.at(-1)!
        return (
          <li key={i} className="border-b border-line">
            <Link to={`/quran/juz/${i + 1}`} className="group flex min-h-18 items-center gap-3 py-2">
              <Number8 n={i + 1} />
              <span className="min-w-0">
                <span className="block font-semibold group-hover:text-gold-ink">{tx('পারা', 'Juz')} {num(i + 1)}</span>
                <span className="block text-xs text-muted">{surahs[first.surah - 1]!.bn} {num(first.from)} – {surahs[end.surah - 1]!.bn} {num(end.to)}</span>
              </span>
            </Link>
          </li>
        )
      })}
    </ol>
  )
}

function Saved() {
  const { tx } = useI18n()
  const marks = useBookmarks('ayah')
  const favs = useBookmarks('favorite')
  if (!marks || !favs) return <Loading />
  if (!marks.length && !favs.length) {
    return <EmptyState title={tx('এখনো কিছু সংরক্ষণ করেননি', 'Nothing saved yet')} action={<Link to="/quran/67" className={buttonClass('primary')}>{tx('সূরা আল-মুলক পড়ুন', 'Read Al-Mulk')}</Link>}>{tx('আয়াতের নিচের বুকমার্ক বা তারা চিহ্ন চাপুন।', 'Use the bookmark or star under any ayah.')}</EmptyState>
  }
  return (
    <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
      <Section title={tx('বুকমার্ক', 'Bookmarks')}><SavedList items={marks} /></Section>
      <Section title={tx('প্রিয়', 'Favorites')} action={<Star aria-hidden size={18} className="text-gold-ink" />}><SavedList items={favs} /></Section>
    </div>
  )
}

function SavedList({ items }: { items: Bookmark[] }) {
  const { tx, num } = useI18n()
  // A favorite is either an ayah ("2:255") or a whole surah ("2").
  const rows = items.flatMap((m) => {
    const ref = parseRef(m.ref)
    const surah = surahs[(ref?.surah ?? Number(m.ref)) - 1]
    return surah ? [{ m, surah, ref }] : []
  }).sort((a, b) => a.surah.id - b.surah.id || (a.ref?.ayah ?? 0) - (b.ref?.ayah ?? 0))
  if (!rows.length) return <p className="text-muted">{tx('খালি', 'Empty')}</p>
  return (
    <ul className="divide-y divide-line">
      {rows.map(({ m, surah, ref }) => {
        const label = `${tx('সূরা', 'Surah')} ${surah.bn}${ref ? `, ${tx('আয়াত', 'ayah')} ${num(ref.ayah)}` : ''}`
        return (
          <li key={m.id} className="flex items-center justify-between">
            <Link to={`/quran/${surah.id}${ref ? `?ayah=${ref.ayah}` : ''}`} className="flex min-h-14 flex-1 items-center hover:text-gold-ink">{label}</Link>
            <IconButton icon={X} label={`${tx('সরান', 'Remove')}: ${label}`} onClick={() => void toggleBookmark(m.type, m.ref)} />
          </li>
        )
      })}
    </ul>
  )
}
