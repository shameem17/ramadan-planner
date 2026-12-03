import { ArrowLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { PageHeader } from '../../components/ui/PageHeader'
import { Button, buttonClass, EmptyState, ErrorState, Loading, Note, Section } from '../../components/ui/primitives'
import { Segmented } from '../../components/ui/Segmented'
import { TextActions, useBookmarks } from '../../components/ui/TextActions'
import { useI18n } from '../../i18n'
import { BOOKS, findBook, isBundledSection, loadSection, RAMADAN_SECTIONS, sectionsOf, type BookId, type Hadith } from '../../services/hadith'
import { useContent } from '../../services/useContent'

function Row({ to, title, detail, lang }: { to: string; title: string; detail?: string; lang?: string }) {
  return (
    <li>
      <Link to={to} className="group flex min-h-14 items-center gap-3 py-2">
        <span className="min-w-0 flex-1"><span lang={lang} className="block group-hover:text-gold-ink">{title}</span>{detail && <span className="block text-sm text-muted">{detail}</span>}</span>
        <ChevronRight aria-hidden size={18} className="text-muted" />
      </Link>
    </li>
  )
}

export function HadithPage() {
  const { tx, num } = useI18n()
  const [params, setParams] = useSearchParams()
  const tab = params.get('t') === 'saved' ? 'saved' : 'books'
  const marks = useBookmarks('hadith')
  return (
    <>
      <PageHeader title={tx('হাদিস', 'Hadith Library')} sub={tx('ছয়টি প্রধান সংকলন, আরবি ও বাংলায়', 'Six major collections in Arabic and Bengali')} />
      <div className="mb-8 max-w-xs">
        <Segmented legend={tx('দেখুন', 'View')} hideLegend value={tab} onChange={(t) => setParams(t === 'saved' ? { t } : {}, { replace: true })} options={[{ value: 'books', label: tx('গ্রন্থ', 'Books') }, { value: 'saved', label: tx('সংরক্ষিত', 'Saved') }]} />
      </div>
      {tab === 'saved' ? (
        !marks ? <Loading /> : marks.length === 0 ? <EmptyState title={tx('এখনো কোনো হাদিস সংরক্ষণ করেননি', 'No saved hadith yet')} action={<Link className={buttonClass('primary')} to="/hadith/bukhari/30">{tx('রোজার অধ্যায় পড়ুন', 'Read the fasting chapter')}</Link>} /> : (
          <ul className="divide-y divide-line">
            {marks.map((m) => {
              const [book, section, n] = m.ref.split('/')
              const b = findBook(book)
              return b && <Row key={m.id} to={`/hadith/${book}/${section}?h=${n}`} title={`${tx(b.bn, b.en)}, ${tx('হাদিস', 'hadith')} ${num(Number(n))}`} />
            })}
          </ul>
        )
      ) : (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <Section title={tx('রমজানের অধ্যায়', 'For Ramadan')}>
            <ul className="divide-y divide-line">
              {RAMADAN_SECTIONS.map((s) => {
                const b = findBook(s.book)!
                return <Row key={`${s.book}${s.section}`} to={`/hadith/${s.book}/${s.section}`} title={tx(s.bn, s.en)} detail={`${tx(b.bn, b.en)}${isBundledSection(s.book, s.section) ? tx(' (অফলাইনে আছে)', ' (available offline)') : ''}`} />
              })}
            </ul>
          </Section>
          <Section title={tx('সব গ্রন্থ', 'All collections')}>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-2">
              {BOOKS.map((b) => (
                <Link key={b.id} to={`/hadith/${b.id}`} className="night flex min-h-40 flex-col items-center justify-end rounded-arch border border-gold/40 p-3 text-center hover:border-gold">
                  <span className="font-display text-lg">{tx(b.bn, b.en)}</span>
                  <span className="text-xs text-night-muted">{tx(`${num(sectionsOf(b.id).length)}টি অধ্যায়`, `${sectionsOf(b.id).length} chapters`)}</span>
                </Link>
              ))}
            </div>
          </Section>
        </div>
      )}
    </>
  )
}

function Back({ to, label }: { to: string; label: string }) {
  return <Link to={to} className="-mt-2 mb-3 inline-flex min-h-11 items-center gap-2 text-gold-ink"><ArrowLeft aria-hidden size={18} />{label}</Link>
}

export function HadithBookPage() {
  const { tx, num } = useI18n()
  const book = findBook(useParams().book)
  if (!book) return <EmptyState title={tx('গ্রন্থটি পাওয়া যায়নি', 'Collection not found')} action={<Link to="/hadith" className={buttonClass()}>{tx('হাদিসে ফিরুন', 'Back')}</Link>} />
  return (
    <>
      <Back to="/hadith" label={tx('সব গ্রন্থ', 'All collections')} />
      <PageHeader title={tx(book.bn, book.en)} sub={tx('অধ্যায়ের নাম উৎসে শুধু ইংরেজিতে আছে', 'Chapter names as given by the source')} />
      <ul className="divide-y divide-line">
        {sectionsOf(book.id).map(([n, name]) => <Row key={n} to={`/hadith/${book.id}/${n}`} title={name} lang="en" detail={`${tx('অধ্যায়', 'Chapter')} ${num(n)}`} />)}
      </ul>
    </>
  )
}

const PAGE = 15

export function HadithSectionPage() {
  const { book: bookParam, section: sectionParam } = useParams()
  const [params] = useSearchParams()
  const book = findBook(bookParam)
  const section = Number(sectionParam)
  const name = book && sectionsOf(book.id).find(([n]) => n === section)?.[1]
  const { tx } = useI18n()
  if (!book || !name) return <EmptyState title={tx('অধ্যায়টি পাওয়া যায়নি', 'Chapter not found')} action={<Link to="/hadith" className={buttonClass()}>{tx('হাদিসে ফিরুন', 'Back')}</Link>} />
  return <SectionReader key={`${book.id}/${section}`} book={book.id} section={section} name={name} focus={Number(params.get('h')) || 0} />
}

function SectionReader({ book, section, name, focus }: { book: BookId; section: number; name: string; focus: number }) {
  const { tx, num } = useI18n()
  const info = findBook(book)!
  const content = useContent(`${book}/${section}`, () => loadSection(book, section))
  const marks = useBookmarks('hadith')
  const saved = new Set(marks?.map((m) => m.ref))
  const [query, setQuery] = useState(focus ? String(focus) : '')
  const [limit, setLimit] = useState(PAGE)
  const title = RAMADAN_SECTIONS.find((s) => s.book === book && s.section === section)
  const q = query.trim()
  const asNumber = Number(q.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))))
  const matches = (h: Hadith) => !q || (Number.isInteger(asNumber) ? h.n === asNumber : h.bn.includes(q) || h.ar.includes(q))
  const list = content.data?.filter(matches)

  return (
    <>
      <Back to={`/hadith/${book}`} label={tx(info.bn, info.en)} />
      <PageHeader title={title ? tx(title.bn, title.en) : name} sub={tx(`${info.bn}, অধ্যায় ${num(section)}`, `${info.en}, chapter ${section}`)} />
      <Note>{tx('বাংলা অনুবাদকের নাম উৎসে "অজ্ঞাত"। বর্ণনাকারীর নাম অনুবাদের ভেতরে আছে। মান শুধু উৎসে থাকলে দেখানো হয়।', 'The source lists the Bengali translator as unknown. Grades appear only where the source provides them.')}</Note>
      {content.error && <div className="mt-4"><ErrorState message={tx('অধ্যায়টি আনা যায়নি। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন। বুখারির রোজার অধ্যায় অফলাইনে পড়া যায়।', 'Could not fetch this chapter. Check your connection. Bukhari’s fasting chapter works offline.')} onRetry={content.retry} /></div>}
      {!content.data && !content.error && <Loading />}
      {content.data && (
        <>
          <input type="search" className="field my-4 max-w-md" aria-label={tx('এই অধ্যায়ে খুঁজুন', 'Search this chapter')} placeholder={tx('এই অধ্যায়ে শব্দ বা হাদিস নম্বর খুঁজুন', 'Search words or number')} value={query} onChange={(e) => { setQuery(e.target.value); setLimit(PAGE) }} />
          <p className="text-sm text-muted" role="status">{tx(`${num(list!.length)}টি হাদিস`, `${list!.length} hadith`)}</p>
          {list!.length === 0 && <p className="py-6">{tx('কিছু পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।', 'No matches. Try another word.')}</p>}
          {list!.slice(0, limit).map((h) => {
            const ref = `${book}/${section}/${h.n}`
            return (
              <article key={h.n} className="border-t border-line py-7">
                <h2 className="text-lg text-gold-ink">{tx('হাদিস', 'Hadith')} {num(h.n)}</h2>
                {h.ar && <p lang="ar" dir="rtl" className="arabic arabic-long mt-2">{h.ar}</p>}
                <p lang="bn" className="mt-3 max-w-[68ch]">{h.bn || <span className="text-muted">বাংলা অনুবাদ নেই</span>}</p>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4">
                  <p className="text-sm text-muted">{h.grades.length ? h.grades.slice(0, 2).map((g) => `${g.grade} (${g.name})`).join(', ') : tx('মানের তথ্য উৎসে নেই', 'No grade in source')}</p>
                  <TextActions type="hadith" refId={ref} saved={saved.has(ref)} label={`${tx('হাদিস', 'hadith')} ${num(h.n)}`} copyText={`${h.ar}\n\n${h.bn}\n\n${info.en} ${h.n}`} />
                </div>
              </article>
            )
          })}
          {list!.length > limit && <Button onClick={() => setLimit((l) => l + PAGE)}>{tx('আরও দেখুন', 'Show more')}</Button>}
        </>
      )}
    </>
  )
}
