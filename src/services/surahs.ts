import { SURAH_BN } from '../content/surahNames'
import meta from '../content/surahMeta.json'

export const surahs = (meta as Array<[string, number, number]>).map(([arabic, count, meccan], i, all) => ({
  id: i + 1,
  arabic,
  bn: SURAH_BN[i]!,
  count,
  meccan: meccan === 1,
  /** Number of ayahs before this surah, for audio file numbering. */
  before: all.slice(0, i).reduce((s, x) => s + x[1], 0),
}))
