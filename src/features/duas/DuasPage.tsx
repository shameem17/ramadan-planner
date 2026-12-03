import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { PageHeader } from '../../components/ui/PageHeader'
import { cx, EmptyState, ErrorState, Loading } from '../../components/ui/primitives'
import { TextActions, useBookmarks } from '../../components/ui/TextActions'
import { useI18n } from '../../i18n'
import { useContent } from '../../services/useContent'
import { CATEGORIES, loadDuas, type Dua } from './data'

function DuaEntry({ dua, saved }: { dua: Dua; saved: boolean }) {
  const { tx } = useI18n()
  const [open, setOpen] = useState(false)
  const long = dua.fromHadith
  return (
    <article className="border-t border-line py-7">
      <h2 className="text-xl">{tx(...dua.title)}</h2>
      <p lang="ar" dir="rtl" className={cx('arabic mt-3', long && open && 'arabic-long')}>{long && !open ? dua.highlight : dua.arabic}</p>
      {long && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="min-h-11 text-gold-ink underline underline-offset-4">
          {open ? tx('সংক্ষেপ করুন', 'Collapse') : tx('পূর্ণ বর্ণনা (সনদসহ) পড়ুন', 'Read the full narration')}
        </button>
      )}
      <p lang="bn" className="mt-2 max-w-[68ch]">{dua.bangla}</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4">
        <p className="text-sm text-muted">{dua.source}{dua.grade && ` — ${tx('মান', 'Grade')}: ${dua.grade}`}</p>
        <TextActions type="dua" refId={dua.id} saved={saved} label={tx(...dua.title)} copyText={`${dua.arabic}\n\n${dua.bangla}\n\n${dua.source}`} />
      </div>
    </article>
  )
}

export function DuasPage() {
  const { tx } = useI18n()
  const [params, setParams] = useSearchParams()
  const category = params.get('c') ?? 'ramadan'
  const duas = useContent('duas', loadDuas)
  const marks = useBookmarks('dua')
  const saved = new Set(marks?.map((m) => m.ref))
  const list = duas.data?.filter((d) => (category === 'saved' ? saved.has(d.id) : d.category === category))
  const tabs = [...CATEGORIES.map((c) => ({ id: c.id as string, label: tx(c.bn, c.en) })), { id: 'saved', label: tx('সংরক্ষিত', 'Saved') }]

  return (
    <>
      <PageHeader title={tx('দোয়া', 'Duas')} sub={tx('কুরআন ও হাদিস থেকে, সূত্রসহ', 'From the Quran and Hadith, with sources')} />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[12rem_minmax(0,1fr)]">
        <div role="group" aria-label={tx('বিষয়', 'Categories')} className="flex flex-wrap gap-2 lg:sticky lg:top-8 lg:flex-col lg:self-start">
          {tabs.map((c) => (
            <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => setParams({ c: c.id }, { replace: true })}
              className={cx('min-h-11 rounded-full border px-4 text-left lg:rounded-sm lg:border-0 lg:border-l-2', category === c.id ? 'border-primary bg-wash font-semibold' : 'border-edge text-muted lg:border-line')}>
              {c.label}
            </button>
          ))}
        </div>
        <div>
          {duas.error && <ErrorState message={tx('দোয়াগুলো লোড করা যায়নি।', 'Could not load duas.')} onRetry={duas.retry} />}
          {!duas.data && !duas.error && <Loading />}
          {list?.length === 0 && <EmptyState title={tx('এখনো কিছু সংরক্ষণ করেননি', 'Nothing saved yet')}>{tx('যে দোয়া বারবার পড়তে চান তার বুকমার্ক চিহ্নে চাপ দিন।', 'Tap the bookmark on any dua to keep it here.')}</EmptyState>}
          {list?.map((d) => <DuaEntry key={d.id} dua={d} saved={saved.has(d.id)} />)}
          <p className="border-t border-line pt-4 text-sm text-muted">{tx('বাংলা অনুবাদ উৎস থেকে অপরিবর্তিত। হাদিসের অনুবাদকের নাম উৎসে দেওয়া নেই; প্রকাশের আগে আলেমের যাচাই প্রয়োজন।', 'Translations are unaltered from the source. Hadith translators are unnamed there; scholarly review is still needed.')}</p>
        </div>
      </div>
    </>
  )
}
