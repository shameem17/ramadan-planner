import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { PageHeader } from '../../components/ui/PageHeader'
import { Bar, buttonClass, cx, EmptyState, Loading } from '../../components/ui/primitives'
import { Segmented } from '../../components/ui/Segmented'
import { useBookmarks } from '../../components/ui/TextActions'
import { db } from '../../db/schema'
import { useI18n } from '../../i18n'
import { cachedKeys } from '../../services/content'
import { isBundled, surahs } from '../../services/quran'

export function QuranPage() {
  const { tx, num } = useI18n()
  const [params, setParams] = useSearchParams()
  const tab = params.get('t') === 'saved' ? 'saved' : 'surahs'
  const [query, setQuery] = useState('')
  const marks = useBookmarks('ayah')
  const lastRead = useLiveQuery(() => db.meta.get('lastRead'), [])?.value as { surah: number; ayah: number } | undefined
  const pages = useLiveQuery(async () => (await db.quranLog.toArray()).reduce((s, r) => s + r.pages, 0), []) ?? 0
  const cache = useLiveQuery(() => cachedKeys(), []) ?? []
  const last = lastRead && surahs[lastRead.surah - 1]
  const digits = query.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).trim()
  const norm = (s: string) => s.replace(/[-\s]/g, '')
  const list = surahs.filter((s) => !digits || String(s.id) === digits || norm(s.bn).includes(norm(digits)) || s.arabic.includes(digits))

  return (
    <>
      <PageHeader title={tx('কুরআন', 'Quran')} sub={tx('১১৪টি সূরা, বাংলা অনুবাদসহ', '114 surahs with Bengali translation')} />
      <div className="night mb-8 grid grid-cols-1 gap-5 rounded-lg p-5 sm:grid-cols-2 sm:p-7">
        <div>
          <p className="text-night-muted">{tx('যেখানে থেমেছিলেন', 'Where you stopped')}</p>
          <p className="font-display text-2xl">{last ? `${last.bn}, ${tx('আয়াত', 'ayah')} ${num(lastRead!.ayah)}` : tx('এখনো চিহ্নিত করেননি', 'Not marked yet')}</p>
          <Link to={last ? `/quran/${last.id}?ayah=${lastRead!.ayah}` : '/quran/1'} className="mt-3 inline-flex min-h-11 items-center rounded-md bg-gold px-4 font-semibold text-[#14231f]">{last ? tx('চালিয়ে যান', 'Continue') : tx('শুরু করুন', 'Start')}</Link>
        </div>
        <div className="self-center">
          <p className="text-night-muted">{tx('খতমের অগ্রগতি (আমলে লেখা পৃষ্ঠা থেকে)', 'Khatam progress (from tracked pages)')}</p>
          <p className="mb-2 font-display text-2xl">{num(pages)} / {num(604)} {tx('পৃষ্ঠা', 'pages')}</p>
          <Bar onNight value={pages / 604} label={tx('খতমের অগ্রগতি', 'Khatam progress')} />
          <Link to="/tracker" className="inline-flex min-h-11 items-center text-gold underline underline-offset-4">{tx('আজকের পৃষ্ঠা লিখুন', "Log today's pages")}</Link>
        </div>
      </div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="w-full max-w-xs"><Segmented legend={tx('দেখুন', 'View')} hideLegend value={tab} onChange={(t) => setParams(t === 'saved' ? { t } : {}, { replace: true })} options={[{ value: 'surahs', label: tx('সূরা', 'Surahs') }, { value: 'saved', label: tx('বুকমার্ক', 'Bookmarks') }]} /></div>
        {tab === 'surahs' && <input type="search" className="field sm:max-w-sm sm:flex-1" aria-label={tx('সূরা খুঁজুন', 'Search surahs')} placeholder={tx('সূরার নাম বা নম্বর', 'Surah name or number')} value={query} onChange={(e) => setQuery(e.target.value)} />}
      </div>
      {tab === 'saved' ? (
        !marks ? <Loading /> : marks.length === 0 ? <EmptyState title={tx('কোনো আয়াত বুকমার্ক করা নেই', 'No bookmarked ayahs')} action={<Link to="/quran/67" className={buttonClass('primary')}>{tx('সূরা আল-মুলক পড়ুন', 'Read Al-Mulk')}</Link>} /> : (
          <ul className="divide-y divide-line">
            {marks.map((m) => {
              const [s, a] = m.ref.split(':').map(Number)
              const surah = surahs[(s ?? 0) - 1]
              return surah && <li key={m.id}><Link to={`/quran/${s}?ayah=${a}`} className="flex min-h-14 items-center hover:text-gold-ink">{tx('সূরা', 'Surah')} {surah.bn}, {tx('আয়াত', 'ayah')} {num(a!)}</Link></li>
            })}
          </ul>
        )
      ) : list.length === 0 ? <p>{tx('এই নামে কোনো সূরা পাওয়া যায়নি।', 'No surah matches.')}</p> : (
        <ol className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s) => {
            const offline = isBundled(s.id) || cache.includes(`quran:${s.id}`)
            return (
              <li key={s.id} className="border-b border-line">
                <Link to={`/quran/${s.id}`} className="group flex min-h-18 items-center gap-3 py-2">
                  <span aria-hidden className="relative grid size-10 shrink-0 place-items-center">
                    <span className="absolute inset-1.5 border border-gold-ink/60" /><span className="absolute inset-1.5 rotate-45 border border-gold-ink/60" />
                    <span className="relative text-sm">{num(s.id)}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold group-hover:text-gold-ink">{s.bn}</span>
                    <span className={cx('block text-xs text-muted')}>{num(s.count)} {tx('আয়াত', 'ayahs')}, {s.meccan ? tx('মাক্কি', 'Meccan') : tx('মাদানি', 'Medinan')}{offline && tx(', অফলাইনে', ', offline')}</span>
                  </span>
                  <span lang="ar" dir="rtl" className="font-arabic text-2xl">{s.arabic}</span>
                </Link>
              </li>
            )
          })}
        </ol>
      )}
    </>
  )
}
