import { ArrowLeft, ChevronLeft, ChevronRight, Download, ListMusic, Play, SlidersHorizontal, Star } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { toast } from '../../components/ui/overlays'
import { Button, buttonClass, EmptyState, IconButton, Note } from '../../components/ui/primitives'
import { useBookmarks } from '../../components/ui/TextActions'
import { toggleBookmark } from '../../db/repo'
import { useI18n } from '../../i18n'
import { scrollBehavior } from '../../lib/motion'
import { useOnline } from '../../lib/useOnline'
import { surahs } from '../../services/surahs'
import { usePreferences } from '../../stores/preferences'
import { juzOf, juzSegments, parseRef, rangeRefs, refKey } from './logic'
import { DownloadStatus } from './DownloadStatus'
import { useAudioDownload } from './useAudioDownload'
import { PlayerBar } from './PlayerBar'
import { ReaderSettings } from './ReaderSettings'
import { SurahSegment, type ReaderState } from './SurahSegment'
import { useKhatam, useLastRead } from './useQuranData'
import { useReadingPosition } from './useReadingPosition'
import { useRecitation } from './useRecitation'

function NotFound({ title }: { title: string }) {
  const { tx } = useI18n()
  return <EmptyState page title={title} action={<Link to="/quran" className={buttonClass()}>{tx('কুরআনের তালিকা', 'Quran index')}</Link>} />
}

export function ReaderPage() {
  const { tx } = useI18n()
  const id = Number(useParams().surah)
  const [params] = useSearchParams()
  const surah = surahs[id - 1]
  if (!surah) return <NotFound title={tx('সূরাটি পাওয়া যায়নি', 'Surah not found')} />
  const focus = parseRef(`${id}:${params.get('ayah')}`)
  return <Reader key={`s${id}`} segments={[{ surah: id, from: 1, to: surah.count }]} focusKey={focus && refKey(focus)} surahId={id} />
}

export function JuzPage() {
  const { tx } = useI18n()
  const juz = Number(useParams().juz)
  if (!Number.isInteger(juz) || juz < 1 || juz > 30) return <NotFound title={tx('পারাটি পাওয়া যায়নি', 'Juz not found')} />
  return <Reader key={`j${juz}`} segments={juzSegments(juz)} focusKey={null} juz={juz} />
}

function Reader({ segments, focusKey, surahId, juz }: { segments: Array<{ surah: number; from: number; to: number }>; focusKey: string | null; surahId?: number; juz?: number }) {
  const { tx, num, t } = useI18n()
  const showTranslation = usePreferences((s) => s.showTranslation)
  const reciter = usePreferences((s) => s.reciter)
  const player = useRecitation()
  const online = useOnline()
  const marks = useBookmarks('ayah')
  const favs = useBookmarks('favorite')
  const lastRead = useLastRead()
  const khatam = useKhatam()
  const [settings, setSettings] = useState(false)
  const [jumped, setJumped] = useState<string | null>(null)
  useReadingPosition()

  const surah = surahId ? surahs[surahId - 1]! : undefined
  const title = surah ? `${tx('সূরা', 'Surah')} ${surah.bn}` : `${tx('পারা', 'Juz')} ${num(juz!)}`
  useEffect(() => { document.title = `${title} | ${t.appName}` }, [title, t.appName])

  const queue = useMemo(() => segments.flatMap((s) => rangeRefs(s.surah, s.from, s.to)), [segments.length, surahId, juz]) // eslint-disable-line
  player.fallbackQueue.current = (id) => rangeRefs(id, 1, surahs[id - 1]!.count)

  // Follow the recitation.
  const { activeKey } = player
  useEffect(() => {
    if (activeKey) document.getElementById(`ayah-${activeKey.replace(':', '-')}`)?.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() })
  }, [activeKey])

  // Stable callback so that only the ayahs whose state changed re-render.
  const live = useRef(player)
  live.current = player
  const onPlay = useCallback((s: number, a: number) => {
    if (live.current.activeKey === `${s}:${a}` && live.current.status !== 'error') return live.current.toggle()
    live.current.playAyahs(queue, queue.findIndex((r) => r.surah === s && r.ayah === a))
  }, [queue])

  const download = useAudioDownload()
  const startDownload = download.start
  const onDownload = useCallback((s: number, a: number) => void startDownload(reciter, s, a), [startDownload, reciter])

  const focus = jumped ?? focusKey
  const state: ReaderState = {
    showTranslation, onPlay, onDownload, focusKey: focus, lastRead,
    playingKey: activeKey,
    isPlaying: player.status === 'playing' || player.status === 'loading',
    bookmarks: useMemo(() => new Set(marks?.map((m) => m.ref)), [marks]),
    favorites: useMemo(() => new Set(favs?.map((m) => m.ref)), [favs]),
    khatamActive: !!khatam && khatam.done < 604,
  }
  const surahFav = !!surah && state.favorites.has(String(surah.id))

  const jump = (ayah: number) => {
    const key = `${surahId}:${ayah}`
    setJumped(key)
    document.getElementById(`ayah-${surahId}-${ayah}`)?.scrollIntoView({ block: 'start' })
  }

  const nav = (to: string, label: string, icon: ReactNode, after?: boolean) => <Link to={to} className={buttonClass()}>{!after && icon}{label}{after && icon}</Link>
  const previous = surahId ? surahId > 1 && nav(`/quran/${surahId - 1}`, surahs[surahId - 2]!.bn, <ChevronLeft aria-hidden size={18} />)
    : juz! > 1 && nav(`/quran/juz/${juz! - 1}`, `${tx('পারা', 'Juz')} ${num(juz! - 1)}`, <ChevronLeft aria-hidden size={18} />)
  const next = surahId ? surahId < 114 && nav(`/quran/${surahId + 1}`, surahs[surahId]!.bn, <ChevronRight aria-hidden size={18} />, true)
    : juz! < 30 && nav(`/quran/juz/${juz! + 1}`, `${tx('পারা', 'Juz')} ${num(juz! + 1)}`, <ChevronRight aria-hidden size={18} />, true)

  return (
    <div className="mx-auto max-w-3xl">
      <header className="sticky top-0 z-10 -mx-4 mb-4 flex items-center gap-1 border-b border-line bg-bg px-2 py-1 sm:mx-0 sm:px-0">
        <Link to={juz ? '/quran?t=juz' : '/quran'} aria-label={tx('কুরআনের তালিকায় ফিরুন', 'Back to Quran index')} className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-sunken"><ArrowLeft aria-hidden size={20} /></Link>
        <h1 className="min-w-0 flex-1 truncate text-lg">{title}</h1>
        {surah && (
          <select className="field !w-24 shrink-0" aria-label={tx('আয়াতে যান', 'Go to ayah')} value="" onChange={(e) => jump(Number(e.target.value))}>
            <option value="" disabled>{tx('আয়াত', 'Ayah')}</option>
            {Array.from({ length: surah.count }, (_, i) => <option key={i} value={i + 1}>{num(i + 1)}</option>)}
          </select>
        )}
        {surah && <IconButton icon={Star} active={surahFav} label={tx('প্রিয় সূরা', 'Favorite surah')} onClick={() => void toggleBookmark('favorite', String(surah.id)).then((on) => toast(on ? tx('প্রিয় তালিকায় যোগ হয়েছে', 'Added to favorites') : tx('প্রিয় তালিকা থেকে সরানো হয়েছে', 'Removed from favorites')))} />}
        <IconButton icon={SlidersHorizontal} label={tx('পড়ার সেটিংস', 'Reading settings')} onClick={() => setSettings(true)} />
      </header>

      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          {surah ? `${num(surah.count)} ${tx('আয়াত', 'ayahs')}, ${surah.meccan ? tx('মাক্কি', 'Meccan') : tx('মাদানি', 'Medinan')}, ${tx('পারা', 'juz')} ${num(juzOf({ surah: surah.id, ayah: 1 }))}`
            : `${num(queue.length)} ${tx('আয়াত', 'ayahs')}`}
        </p>
        <div className="flex flex-wrap gap-2">
          {surah && <Button variant="outline" onClick={() => void download.start(reciter, surah.id)} disabled={download.state?.status === 'downloading'}><Download aria-hidden size={18} />{tx('পুরো সূরা ডাউনলোড', 'Download full surah')}</Button>}
          {surah && <Button variant="primary" onClick={() => player.playSurah(surah.id)}><Play aria-hidden size={18} />{tx('পুরো সূরা শুনুন', 'Play full surah')}</Button>}
          <Button variant={surah ? 'outline' : 'primary'} onClick={() => player.playAyahs(queue)}><ListMusic aria-hidden size={18} />{tx('আয়াত ধরে শুনুন', 'Play verse by verse')}</Button>
        </div>
      </div>

      {download.state && <DownloadStatus state={download.state} onCancel={download.cancel} onDismiss={download.dismiss} />}

      {!online && <Note>{tx('তিলাওয়াতের অডিও অফলাইনের জন্য সংরক্ষণ করা হয় না। শুনতে ইন্টারনেট লাগবে।', 'Recitation audio is not saved for offline use. Listening needs the internet.')}</Note>}

      {segments.map((s, i) => (
        <SurahSegment key={s.surah} id={s.surah} from={s.from} to={s.to} heading={!!juz} state={state}
          eager={i === 0 || !!activeKey?.startsWith(`${s.surah}:`)} />
      ))}

      <nav aria-label={tx('আগের ও পরের অংশ', 'Previous and next')} className="mt-6 flex justify-between gap-3">
        {previous || <span />}
        {next || <span />}
      </nav>

      <PlayerBar player={player} />
      <ReaderSettings open={settings} onClose={() => setSettings(false)} />
    </div>
  )
}
