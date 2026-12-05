import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { PageHeader } from '../../components/ui/PageHeader'
import { buttonClass, cx, EmptyState, ErrorState, Loading, Note } from '../../components/ui/primitives'
import { ReadingSize } from '../../components/ui/ReadingSize'
import { TextActions, useBookmarks } from '../../components/ui/TextActions'
import { useI18n } from '../../i18n'
import { useContent } from '../../services/useContent'
import { CATEGORIES, loadDuas, type Dua } from './data'

function DuaEntry({ dua, saved }: { dua: Dua; saved: boolean }) {
  const { tx } = useI18n()
  const [open, setOpen] = useState(false)
  const long = dua.highlight !== dua.arabic
  const fromQuran = !dua.grade && !dua.link
  return (
    <article className="border-t border-line py-8">
      <h2 className="text-xl">{tx(...dua.title)}</h2>
      {dua.guidance && <p className="text-sm text-gold-ink">{tx('হাদিসের নির্দেশনা, পড়ার নির্দিষ্ট দোয়া নয়', 'Guidance from hadith, not a set supplication')}</p>}
      <p lang="ar" dir="rtl" className={cx('arabic mt-3', (open || dua.arabic.length > 300) && 'arabic-long')}>{open ? dua.arabic : dua.highlight}</p>
      {long && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="min-h-11 text-gold-ink underline underline-offset-4">
          {open ? tx('শুধু দোয়া দেখুন', 'Show the dua only') : tx('পূর্ণ আরবি বর্ণনা পড়ুন', 'Read the full Arabic narration')}
        </button>
      )}
      {!dua.guidance && (
        <p className="mt-3 text-sm text-muted">
          {dua.pronunciation ? `${tx('উচ্চারণ', 'Pronunciation')}: ${dua.pronunciation.text} (${dua.pronunciation.reviewer})` : tx('যাচাইকৃত বাংলা উচ্চারণ নেই', 'No verified Bengali pronunciation')}
        </p>
      )}
      <h3 className="mt-3 text-sm text-muted">{fromQuran ? tx('বাংলা অর্থ', 'Bengali meaning') : tx('বাংলা অর্থ (পূর্ণ বর্ণনার)', 'Bengali meaning (full narration)')}</h3>
      <p lang="bn" className="translation max-w-[68ch] whitespace-pre-line">{dua.bangla}</p>
      <p className="mt-3 text-sm text-muted">{tx('সূত্র', 'Reference')}: {dua.source}{dua.grade && ` · ${tx('মান', 'Grade')}: ${dua.grade}`}</p>
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <TextActions type="dua" refId={dua.id} saved={saved} label={tx(...dua.title)} copyText={`${dua.highlight}\n\n${dua.bangla}\n\n${dua.source}${dua.grade ? ` (${dua.grade})` : ''}`} />
        {dua.link && <Link to={dua.link} className={buttonClass('quiet')}>{tx('হাদিস ও ব্যাখ্যা', 'Hadith and explanation')}</Link>}
      </div>
    </article>
  )
}

export function DuasPage() {
  const { tx } = useI18n()
  const [params, setParams] = useSearchParams()
  const asked = params.get('c')
  const category = asked === 'saved' ? asked : (CATEGORIES.find((c) => c.id === asked)?.id ?? CATEGORIES[0].id)
  const duas = useContent('duas', loadDuas)
  const marks = useBookmarks('dua')
  const saved = new Set(marks?.map((m) => m.ref))
  const list = duas.data?.filter((d) => (category === 'saved' ? saved.has(d.id) : d.categories.includes(category)))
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
        <div className="min-w-0">
          <ReadingSize />
          {category === 'suhoor-iftar' && <Note>{tx('সেহরির জন্য নির্দিষ্ট কোনো দোয়া এই সংগ্রহের উৎসে পাওয়া যায়নি, তাই শুধু সেহরি সম্পর্কিত হাদিস দেখানো হয়েছে।', 'No specific suhoor supplication was found in these sources, so only narrations about suhoor are shown.')}</Note>}
          {duas.error && <ErrorState message={tx('দোয়াগুলো লোড করা যায়নি।', 'Could not load duas.')} onRetry={duas.retry} />}
          {!duas.data && !duas.error && <Loading />}
          {duas.data && list?.length === 0 && <EmptyState title={tx('এখনো কিছু সংরক্ষণ করেননি', 'Nothing saved yet')}>{tx('যে দোয়া বারবার পড়তে চান তার বুকমার্ক চিহ্নে চাপ দিন।', 'Tap the bookmark on any dua to keep it here.')}</EmptyState>}
          {list?.map((d) => <DuaEntry key={d.id} dua={d} saved={saved.has(d.id)} />)}
          <p className="border-t border-line pt-4 text-sm text-muted">{tx('উৎস: কুরআন (quran-json, Tanzil থেকে), HadeethEnc.com এবং fawazahmed0/hadith-api (অনুবাদকের নাম অজ্ঞাত)। লেখা অপরিবর্তিত। বাছাই, শিরোনাম ও বিষয়ভাগ আমাদের সম্পাদনা; প্রকাশের আগে আলেমের যাচাই প্রয়োজন।', 'Sources: Quran (quran-json, via Tanzil), HadeethEnc.com and fawazahmed0/hadith-api (translator unknown). Text is unaltered. Selection, titles and grouping are editorial and still need scholarly review.')}</p>
        </div>
      </div>
    </>
  )
}
