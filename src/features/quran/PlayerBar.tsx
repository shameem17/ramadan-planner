import { LoaderCircle, Pause, Play, Repeat, SkipBack, SkipForward, X } from 'lucide-react'
import { IconButton } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { useOnline } from '../../lib/useOnline'
import { reciter as findReciter } from '../../services/audio'
import { surahs } from '../../services/surahs'
import { REPEATS, SPEEDS, usePreferences } from '../../stores/preferences'
import type { Recitation } from './useRecitation'

export function PlayerBar({ player }: { player: Recitation }) {
  const { tx, num } = useI18n()
  const { reciter, speed, repeat, update } = usePreferences()
  const online = useOnline()
  const { track, status, ref, time } = player
  if (!track) return null
  const voice = findReciter(reciter)
  const surah = surahs[(track.mode === 'surah' ? track.surah : ref!.surah) - 1]!
  const title = track.mode === 'surah' ? `${surah.bn}, ${tx('পুরো সূরা', 'full surah')}` : `${surah.bn}, ${tx('আয়াত', 'ayah')} ${num(ref!.ayah)}`
  const running = status === 'playing' || status === 'loading'
  const clock = (s: number) => `${num(Math.floor(s / 60))}:${Math.floor(s % 60) < 10 ? num(0) : ''}${num(Math.floor(s % 60))}`
  const cycle = <T,>(list: readonly T[], value: T) => list[(list.indexOf(value) + 1) % list.length]!
  const repeatLabel = repeat === 0 ? '∞' : `${num(repeat)}×`

  return (
    <div role="region" aria-label={tx('তিলাওয়াত প্লেয়ার', 'Recitation player')} className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-overlay">
      <div className="mx-auto max-w-3xl px-3 py-2">
        {status === 'error' && (
          <p role="alert" className="py-1 text-sm text-danger">
            {online ? tx('অডিও পাওয়া যায়নি বা চালানো গেল না। ইন্টারনেট দেখুন, আবার চেষ্টা করুন, অথবা অন্য ক্বারি বেছে নিন।', 'Audio is missing or could not play. Check your connection, retry, or choose another reciter.')
              : tx('অফলাইনে অডিও চালানো গেল না। এই অ্যাপ তিলাওয়াত সংরক্ষণ করে না।', 'Audio could not play offline. This app does not save recitations.')}
          </p>
        )}
        {player.fellBack && status !== 'error' && <p role="status" className="py-1 text-sm">{tx('পুরো সূরার ফাইল পাওয়া যায়নি, তাই আয়াত ধরে ধরে চলছে।', 'The full-surah file is unavailable, so it is playing ayah by ayah.')}</p>}
        <div className="flex items-baseline justify-between gap-3">
          <p className="min-w-0 truncate font-semibold">{title}</p>
          <p className="min-w-0 truncate text-xs text-muted">{tx(voice.bn, voice.en)}</p>
        </div>
        {track.mode === 'surah' && (
          <div className="flex items-center gap-2 text-xs text-muted">
            <span>{clock(time.at)}</span>
            <input type="range" className="h-11 min-w-0 flex-1 accent-current" aria-label={tx('অডিওর অবস্থান', 'Seek')} min={0} max={time.length || 1} step={1} value={Math.min(time.at, time.length || 0)} disabled={!time.length} onChange={(e) => player.seek(Number(e.target.value))} />
            <span>{clock(time.length)}</span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <button type="button" className="min-h-11 min-w-14 rounded-md px-2 text-sm font-semibold hover:bg-sunken" aria-label={`${tx('গতি', 'Speed')} ${num(speed)}×`} onClick={() => update({ speed: cycle(SPEEDS, speed) })}>{num(speed)}×</button>
          <div className="flex items-center">
            <IconButton icon={SkipBack} label={tx('আগের আয়াত', 'Previous ayah')} disabled={track.mode !== 'ayahs' || track.step.index === 0} onClick={() => player.skip(-1)} />
            <button type="button" onClick={player.toggle} aria-label={status === 'error' ? tx('আবার চেষ্টা করুন', 'Retry') : running ? tx('বিরতি', 'Pause') : tx('চালান', 'Resume')} className="mx-1 grid size-12 place-items-center rounded-full bg-primary text-on-primary">
              {status === 'loading' ? <LoaderCircle aria-hidden size={22} className="animate-spin" /> : status === 'playing' ? <Pause aria-hidden size={22} /> : <Play aria-hidden size={22} />}
            </button>
            <IconButton icon={SkipForward} label={tx('পরের আয়াত', 'Next ayah')} disabled={track.mode !== 'ayahs' || track.step.index >= track.queue.length - 1} onClick={() => player.skip(1)} />
          </div>
          <div className="flex items-center">
            <button type="button" disabled={track.mode !== 'ayahs'} className="flex min-h-11 min-w-14 items-center justify-center gap-1 rounded-md px-2 text-sm font-semibold hover:bg-sunken disabled:opacity-35" aria-label={`${tx('আয়াত পুনরাবৃত্তি', 'Repeat each ayah')} ${repeatLabel}`} onClick={() => update({ repeat: cycle(REPEATS, repeat) })}>
              <Repeat aria-hidden size={16} />{repeatLabel}
            </button>
            <IconButton icon={X} label={tx('প্লেয়ার বন্ধ করুন', 'Close player')} onClick={player.stop} />
          </div>
        </div>
      </div>
    </div>
  )
}
