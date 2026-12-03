import { bundled } from '../../services/content'
import type { Ayah } from '../../services/quran'
import type { Hadith } from '../../services/hadith'
import { SURAH_BN } from '../../content/surahNames'

export const CATEGORIES = [
  { id: 'ramadan', bn: 'রমজান', en: 'Ramadan' }, { id: 'forgiveness', bn: 'ক্ষমা', en: 'Forgiveness' }, { id: 'family', bn: 'পরিবার', en: 'Family' },
  { id: 'knowledge', bn: 'জ্ঞান ও কাজ', en: 'Knowledge' }, { id: 'hardship', bn: 'বিপদ', en: 'Hardship' }, { id: 'daily', bn: 'প্রতিদিন', en: 'Daily' },
] as const
export type CategoryId = (typeof CATEGORIES)[number]['id']

interface Entry { id: string; category: CategoryId; bn: string; en: string; ayahs?: string[]; hadith?: string; /** Arabic phrase to feature; must be a substring of the source text. */ pick?: [string, string] }

// References only. All Arabic and Bengali text is loaded from the generated content files.
const ENTRIES: Entry[] = [
  { id: 'iftar', category: 'ramadan', bn: 'ইফতারের সময়', en: 'At iftar', hadith: 'abudawud/2357', pick: ['ذهب', 'شاء الله'] },
  { id: 'qadr', category: 'ramadan', bn: 'লাইলাতুল কদরের রাতে', en: 'On Laylat al-Qadr', hadith: 'tirmidhi/3513', pick: ['اللهم', 'عني'] },
  { id: 'moon', category: 'ramadan', bn: 'নতুন চাঁদ দেখলে', en: 'On sighting the new moon', hadith: 'tirmidhi/3451' },
  { id: 'accept', category: 'ramadan', bn: 'আমল কবুলের জন্য', en: 'For acceptance', ayahs: ['2:127'] },
  { id: 'adam', category: 'forgiveness', bn: 'নিজের ভুলের ক্ষমা চেয়ে', en: 'Seeking pardon', ayahs: ['7:23'] },
  { id: 'burden', category: 'forgiveness', bn: 'ভুল-ত্রুটি ও ভার থেকে মুক্তি', en: 'Relief from burdens', ayahs: ['2:286'] },
  { id: 'mercy', category: 'forgiveness', bn: 'ক্ষমা ও রহমত', en: 'Forgiveness and mercy', ayahs: ['23:118'] },
  { id: 'brothers', category: 'forgiveness', bn: 'আগের মুমিনদের জন্য', en: 'For believers before us', ayahs: ['59:10'] },
  { id: 'parents', category: 'family', bn: 'বাবা-মায়ের জন্য', en: 'For parents', ayahs: ['17:24'] },
  { id: 'children', category: 'family', bn: 'স্ত্রী-সন্তানের জন্য', en: 'For spouse and children', ayahs: ['25:74'] },
  { id: 'family-forgive', category: 'family', bn: 'নিজের ও বাবা-মায়ের ক্ষমা', en: 'For self and parents', ayahs: ['14:41'] },
  { id: 'ilm', category: 'knowledge', bn: 'জ্ঞান বৃদ্ধির জন্য', en: 'For more knowledge', ayahs: ['20:114'] },
  { id: 'ease', category: 'knowledge', bn: 'কাজ সহজ হওয়ার জন্য', en: 'For ease in a task', ayahs: ['20:25', '20:26', '20:27', '20:28'] },
  { id: 'yunus', category: 'hardship', bn: 'কষ্টের সময় (দোয়া ইউনুস)', en: 'In distress', ayahs: ['21:87'] },
  { id: 'wellbeing', category: 'hardship', bn: 'সুস্থতা ও বিপদ থেকে আশ্রয়', en: 'Health and refuge', hadith: 'abudawud/5090' },
  { id: 'good', category: 'daily', bn: 'দুনিয়া ও আখিরাতের কল্যাণ', en: 'Good in both worlds', ayahs: ['2:201'] },
  { id: 'steadfast', category: 'daily', bn: 'হিদায়াতে অটল থাকা', en: 'Steadfast hearts', ayahs: ['3:8'] },
  { id: 'eating', category: 'daily', bn: 'খাওয়ার শুরুতে', en: 'Before eating', hadith: 'abudawud/3767' },
]

export interface Dua { id: string; category: CategoryId; title: [string, string]; arabic: string; bangla: string; highlight: string; source: string; grade?: string; fromHadith: boolean }

const MARK = /\p{M}/u

/** Substring of `text` from the word `first` to the word `last`, compared without vowel marks. Returns all of it if not found. */
export function excerpt(text: string, first: string, last: string): string {
  let bare = ''
  const at: number[] = []
  for (let i = 0; i < text.length; i++) if (!MARK.test(text[i]!)) { bare += text[i]; at.push(i) }
  const strip = (v: string) => v.replace(/\p{M}/gu, '')
  const from = bare.indexOf(strip(first))
  const to = from < 0 ? -1 : bare.indexOf(strip(last), from)
  if (to < 0) return text
  let end = at[to + strip(last).length - 1]! + 1
  while (end < text.length && MARK.test(text[end]!)) end++
  return text.slice(at[from], end)
}

const HADITH_BOOK: Record<string, string> = { abudawud: 'সুনানে আবু দাউদ', tirmidhi: 'জামে তিরমিজি' }
const bnNum = (v: string | number) => String(v).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[Number(d)]!)

export async function loadDuas(): Promise<Dua[]> {
  const [q, h] = (await Promise.all([bundled('duas-quran.json'), bundled('duas-hadith.json')])) as [Record<string, Ayah>, Record<string, Hadith>]
  return ENTRIES.map((e) => {
    const base = { id: e.id, category: e.category, title: [e.bn, e.en] as [string, string] }
    if (e.ayahs) {
      const list = e.ayahs.map((r) => q[r]!)
      const [surah, first] = e.ayahs[0]!.split(':')
      const last = e.ayahs.at(-1)!.split(':')[1]
      const arabic = list.map((a) => a.ar).join(' ۝ ')
      return { ...base, arabic, highlight: arabic, bangla: list.map((a) => a.bn).join(' '), source: `সূরা ${SURAH_BN[Number(surah) - 1]} ${bnNum(surah!)}:${bnNum(first!)}${last !== first ? `–${bnNum(last!)}` : ''}`, fromHadith: false }
    }
    const [book, number] = e.hadith!.split('/')
    const item = h[e.hadith!]!
    // The featured phrase is cut out of the source text itself, never retyped.
    let highlight = item.ar
    if (e.pick) highlight = excerpt(item.ar, ...e.pick)
    return { ...base, arabic: item.ar, highlight, bangla: item.bn, source: `${HADITH_BOOK[book!]} ${bnNum(number!)}`, grade: item.grades[0] && `${item.grades[0].grade}, ${item.grades[0].name}`, fromHadith: true }
  })
}
