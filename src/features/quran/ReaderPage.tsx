import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowLeft, BookmarkCheck, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { toast } from '../../components/ui/overlays'
import { PageHeader } from '../../components/ui/PageHeader'
import { buttonClass, cx, EmptyState, ErrorState, IconButton, Loading } from '../../components/ui/primitives'
import { Segmented } from '../../components/ui/Segmented'
import { TextActions, useBookmarks } from '../../components/ui/TextActions'
import { setMeta } from '../../db/repo'
import { db } from '../../db/schema'
import { useI18n } from '../../i18n'
import { ayahAudio, loadSurah, surahs, type Ayah, type QuranSource } from '../../services/quran'
import { useContent } from '../../services/useContent'
import { TEXT_SIZES, usePreferences } from '../../stores/preferences'

const SOURCES: Record<QuranSource, [string, string]> = {
  bundled: ['অফলাইন নমুনা: quran-json 3.1.2 (আরবি পাঠ QuranEnc থেকে)', 'Offline sample set: quran-json 3.1.2 (Arabic from QuranEnc)'],
  quranenc: ['অনুবাদ: ড. আবু বকর মুহাম্মাদ যাকারিয়া, সূত্র QuranEnc.com', 'Translation: Dr. Abu Bakr Muhammad Zakaria, via QuranEnc.com'],
  alquran: ['অনুবাদ: মুহিউদ্দীন খান, সূত্র AlQuran Cloud', 'Translation: Muhiuddin Khan, via AlQuran Cloud'],
}

export function ReaderPage() {
  const { tx } = useI18n()
  const id = Number(useParams().surah)
  const [params] = useSearchParams()
  if (!surahs[id - 1]) return <EmptyState title={tx('সূরাটি পাওয়া যায়নি', 'Surah not found')} action={<Link to="/quran" className={buttonClass()}>{tx('সূরার তালিকা', 'All surahs')}</Link>} />
  return <Reader key={id} id={id} focus={Number(params.get('ayah')) || 0} />
}

function Reader({ id, focus }: { id: number; focus: number }) {
  const { tx, num } = useI18n()
  const surah = surahs[id - 1]!
  const content = useContent(`surah-${id}`, () => loadSurah(id))
  const basmalah = useContent('basmalah', () => loadSurah(1))
  const marks = useBookmarks('ayah')
  const saved = new Set(marks?.map((m) => m.ref))
  const lastRead = useLiveQuery(() => db.meta.get('lastRead'), [])?.value as { surah: number; ayah: number } | undefined
  const { showTranslation, arabicSize, update } = usePreferences()
  const [playing, setPlaying] = useState(0)
  const audio = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    if (content.data && focus) document.getElementById(`ayah-${focus}`)?.scrollIntoView({ block: 'center' })
  }, [content.data, focus])
  useEffect(() => () => audio.current?.pause(), [])

  const stop = () => { audio.current?.pause(); audio.current = null; setPlaying(0) }
  const play = (n: number) => {
    stop()
    const player = new Audio(ayahAudio(id, n))
    audio.current = player
    setPlaying(n)
    player.onended = () => (n < surah.count ? play(n + 1) : stop())
    const fail = () => { if (audio.current === player) { stop(); toast(tx('তিলাওয়াত চালানো গেল না। ইন্টারনেট লাগবে।', 'Could not play. Audio needs internet.')) } }
    player.onerror = fail
    player.play().catch(fail)
    document.getElementById(`ayah-${n}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }
  const mark = (a: Ayah) => void setMeta('lastRead', { surah: id, ayah: a.n }).then(() => toast(tx('পড়ার জায়গা সংরক্ষিত', 'Place saved')))
  // QuranEnc ayah text excludes the basmalah; AlQuran Cloud's Uthmani edition already includes it.
  const showBasmalah = id !== 1 && id !== 9 && content.data?.source !== 'alquran'

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/quran" className="-mt-2 mb-3 inline-flex min-h-11 items-center gap-2 text-gold-ink"><ArrowLeft aria-hidden size={18} />{tx('সব সূরা', 'All surahs')}</Link>
      <PageHeader title={`${tx('সূরা', 'Surah')} ${surah.bn}`} sub={tx(`সূরা নম্বর ${num(id)}, আয়াত ${num(surah.count)}টি`, `Surah ${id}, ${surah.count} ayahs`)}
        actions={<button type="button" className={buttonClass('primary')} onClick={() => (playing ? stop() : play(focus || 1))}>{playing ? <Pause aria-hidden size={18} /> : <Play aria-hidden size={18} />}{playing ? tx('থামান', 'Pause') : tx('তিলাওয়াত শুনুন', 'Listen')}</button>} />
      <div className="mb-6 flex flex-wrap items-end gap-5 border-y border-line py-3">
        <Segmented legend={tx('আরবির আকার', 'Arabic size')} value={arabicSize} onChange={(arabicSize) => update({ arabicSize })} options={TEXT_SIZES.map((v, i) => ({ value: v, label: ['ক', 'ক+', 'ক++'][i]! }))} />
        <Segmented legend={tx('অনুবাদ', 'Translation')} value={showTranslation ? 1 : 0} onChange={(v) => update({ showTranslation: v === 1 })} options={[{ value: 1, label: tx('দেখান', 'Show') }, { value: 0, label: tx('লুকান', 'Hide') }]} />
      </div>
      {content.error && <ErrorState message={tx('সূরাটি আনা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন। সূরা ১, ৬৭ ও ৯৩–১১৪ অফলাইনে পড়া যায়।', 'Could not fetch this surah. Surahs 1, 67 and 93–114 work offline.')} onRetry={content.retry} />}
      {!content.data && !content.error && <Loading />}
      {content.data && (
        <>
          {showBasmalah && basmalah.data && <p lang="ar" dir="rtl" className="quran text-center">{basmalah.data.ayahs[0]!.ar}</p>}
          <ol>
            {content.data.ayahs.map((a) => {
              const ref = `${id}:${a.n}`
              const isLast = lastRead?.surah === id && lastRead.ayah === a.n
              return (
                <li key={a.n} id={`ayah-${a.n}`} className={cx('border-b border-line px-1 py-6 transition-colors sm:px-4', (playing === a.n || (!playing && focus === a.n)) && 'rounded-md bg-wash')}>
                  <p lang="ar" dir="rtl" className="quran">{a.ar} <span className="font-arabic text-gold-ink">﴿{a.n.toLocaleString('ar-EG')}﴾</span></p>
                  {showTranslation && <p lang="bn" className="mt-3 max-w-[68ch]"><span className="mr-2 text-gold-ink">{num(a.n)}.</span>{a.bn}</p>}
                  <div className="mt-2 flex items-center justify-between">
                    <TextActions type="ayah" refId={ref} saved={saved.has(ref)} label={`${tx('আয়াত', 'ayah')} ${num(a.n)}`} copyText={`${a.ar}\n\n${a.bn}\n\n(${surah.bn} ${ref})`}>
                      <IconButton icon={playing === a.n ? Pause : Play} label={`${playing === a.n ? tx('থামান', 'Pause') : tx('শুনুন', 'Play')}: ${tx('আয়াত', 'ayah')} ${num(a.n)}`} onClick={() => (playing === a.n ? stop() : play(a.n))} />
                      <IconButton icon={BookmarkCheck} className={isLast ? '!text-gold-ink' : undefined} aria-pressed={isLast} label={`${tx('এখানে থামলাম', 'I stopped here')}: ${num(a.n)}`} onClick={() => mark(a)} />
                    </TextActions>
                    {isLast && <span className="text-sm text-gold-ink">{tx('এখানে থেমেছিলেন', 'Your place')}</span>}
                  </div>
                </li>
              )
            })}
          </ol>
          <p className="mt-4 text-sm text-muted">{tx(...SOURCES[content.data.source])}. {tx('তিলাওয়াত: মিশারি আল-আফাসি (Islamic Network)।', 'Recitation: Mishary Alafasy (Islamic Network).')}</p>
        </>
      )}
      <nav aria-label={tx('পাশের সূরা', 'Adjacent surahs')} className="mt-6 flex justify-between gap-3">
        {id > 1 ? <Link to={`/quran/${id - 1}`} className={buttonClass()}><ChevronLeft aria-hidden size={18} />{surahs[id - 2]!.bn}</Link> : <span />}
        {id < 114 && <Link to={`/quran/${id + 1}`} className={buttonClass()}>{surahs[id]!.bn}<ChevronRight aria-hidden size={18} /></Link>}
      </nav>
    </div>
  )
}
