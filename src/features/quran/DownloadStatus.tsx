import { CircleCheck, Download, ExternalLink, X } from 'lucide-react'
import { IconButton } from '../../components/ui/primitives'
import { useI18n } from '../../i18n'
import { reciter as findReciter } from '../../services/audio'
import { surahs } from '../../services/surahs'
import type { DownloadState } from './useAudioDownload'

const mb = (bytes: number) => bytes / 1_048_576

/** Progress and outcome of the current recitation download. */
export function DownloadStatus({ state, onCancel, onDismiss }: { state: DownloadState; onCancel: () => void; onDismiss: () => void }) {
  const { tx, num } = useI18n()
  const voice = findReciter(state.reciter)
  const what = `${surahs[state.surah - 1]!.bn}${state.ayah ? `, ${tx('আয়াত', 'ayah')} ${num(state.ayah)}` : ''} — ${tx(voice.bn, voice.en)}`
  const size = (n: number) => `${num(+mb(n).toFixed(1))} ${tx('মেগাবাইট', 'MB')}`
  const percent = state.total ? Math.min(100, Math.round((state.received / state.total) * 100)) : null
  const failed = state.status === 'missing' || state.status === 'blocked' || state.status === 'failed'

  return (
    <div role={failed ? 'alert' : 'status'} className="mb-3 rounded-md border border-line bg-surface p-3 text-sm">
      <div className="flex items-start gap-2">
        {state.status === 'done' ? <CircleCheck aria-hidden size={18} className="mt-0.5 shrink-0 text-gold-ink" /> : <Download aria-hidden size={18} className="mt-0.5 shrink-0 text-gold-ink" />}
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{what}</p>
          {state.status === 'downloading' && (
            <>
              <progress className="mt-1 h-2 w-full" max={100} value={percent ?? undefined} aria-label={tx('ডাউনলোডের অগ্রগতি', 'Download progress')} />
              <p className="text-muted">{state.total ? `${size(state.received)} / ${size(state.total)} (${num(percent!)}%)` : state.received ? size(state.received) : tx('শুরু হচ্ছে…', 'Starting…')}</p>
            </>
          )}
          {state.status === 'done' && <p>{tx('ডাউনলোড হয়েছে। ফাইলটি আপনার ব্রাউজারের ডাউনলোড ফোল্ডারে আছে। অ্যাপ নিজে কোনো অডিও জমা রাখে না।', 'Downloaded. The file is in your browser’s downloads. The app itself keeps no audio.')}</p>}
          {state.status === 'missing' && <p>{tx('এই ক্বারির এই ফাইলটি সার্ভারে পাওয়া যায়নি। অন্য ক্বারি বেছে নিন।', 'The server has no such file for this reciter. Choose another reciter.')}</p>}
          {state.status === 'failed' && <p>{tx('সার্ভার ফাইলটি দিতে পারেনি। একটু পরে আবার চেষ্টা করুন।', 'The server could not provide the file. Try again shortly.')}</p>}
          {state.status === 'blocked' && (
            <>
              <p>{tx('ডাউনলোড করা গেল না: ইন্টারনেট নেই, অথবা সার্ভার এই অ্যাপকে ফাইল নিতে দেয়নি।', 'Could not download: you may be offline, or the server does not let this app fetch the file.')}</p>
              <a href={state.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-1 text-gold-ink underline">
                <ExternalLink aria-hidden size={14} />{tx('ফাইলটি সরাসরি খুলুন (সার্ভারের ঠিকানায় যাবে)', 'Open the file directly (visits the audio server)')}
              </a>
            </>
          )}
        </div>
        <IconButton icon={X} label={state.status === 'downloading' ? tx('ডাউনলোড বাতিল', 'Cancel download') : tx('বন্ধ করুন', 'Dismiss')} onClick={state.status === 'downloading' ? onCancel : onDismiss} />
      </div>
    </div>
  )
}
