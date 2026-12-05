# Content sources — research of 2026-12-02

**Limit of this check:** the build environment could reach GitHub and package registries only.
Hadith files and the `quran-json` package were downloaded and inspected. QuranEnc, AlQuran Cloud and
the Islamic Network CDN were checked from their published pages only: apart from raw.githubusercontent.com
(live: HTTP 200, `Access-Control-Allow-Origin: *`), **no live response or CORS header was tested.** Run `npm run verify:apis` on a normal connection before Phase 5.

| Use | Choice | Key | CORS | Terms |
|---|---|---|---|---|
| Arabic text + Bengali (primary) | QuranEnc API, `bengali_zakaria` | none | page says open | republish allowed: no changes, credit publisher and QuranEnc, state version, keep up to date, no inappropriate ads |
| Fallback | AlQuran Cloud, `bn.bengali` (Muhiuddin Khan) | none | untested | text may be stored unaltered; translations stay the translator's copyright |
| Audio | Islamic Network CDN (ayah and surah) | none | untested | personal/educational use; a reciter may ask for removal from commercial products |
| Hadith | fawazahmed0/hadith-api (jsDelivr, raw GitHub fallback) | none | untested | repository is public domain (Unlicense); see warnings |

Rejected: **Quran Foundation (quran.com) API** — content endpoints need a client secret, which requires a server.
Not primary: `quran-json` npm — 114 surahs, 6236 ayat, no empty text or translation; but its Bengali text comes
via Tanzil (terms for translations not confirmed) and its licence is stated inconsistently (CC-BY-4.0 vs CC-BY-SA-4.0).

## Endpoints
    https://quranenc.com/api/v1/translation/sura/bengali_zakaria/{1..114}
    https://quranenc.com/api/v1/translations/list/bn          (version number)
    https://api.alquran.cloud/v1/surah/{n}/editions/quran-uthmani,bn.bengali
    https://cdn.islamic.network/quran/audio/{kbps}/{reciter}/{globalAyah 1..6236}.mp3
    https://cdn.islamic.network/quran/audio-surah/{kbps}/{reciter}/{surah}.mp3
    https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/{ara|ben}-{book}/sections/{n}.json
Reciter bitrates differ; read them from the CDN's info files, do not assume 128.

## Hadith dataset: measured gaps (Bengali editions)
| Book | Entries | Empty Bengali | With grades |
|---|---|---|---|
| Bukhari | 7589 | 60 | 0 |
| Muslim | 7563 | 203 | 0 |
| Abu Dawud | 5274 | 4 | 5274 |
| Tirmidhi | 3998 | 103 | 3954 |
| Nasai | 5765 | 109 | 5758 |
| Ibn Majah | 4343 | 7 | 4341 |

- Bengali translators are listed as "Unknown". Provenance is unverified; the UI must say so. **Owner decision needed before public release.**
- No narrator field: the narrator is inside the text. Do not extract it automatically; show "আলাদা তথ্য নেই".
- No chapter-name translation: section names are English.
- Bukhari and Muslim have no grade data. Do not synthesise one; a general note about the collections must be labelled as editorial.
- Empty entries show "বাংলা অনুবাদ নেই", never a substitute.
- Full books are 5–15 MB: load by section. Search covers downloaded sections only, and says so.

## Other content
- **Bengali Quran transliteration:** no verified source found. Omitted until one is supplied.
- **Duas:** no verified API chosen. Store *references* (surah:ayah, or book+number) and render text from the sources above. Pronunciation only if a named person has reviewed it.
- **Prayer times:** `adhan` (offline, no API). Suggested defaults for Bangladesh: Karachi method, Hanafi Asr; user can change.
- **Hijri date:** `Intl` Umm al-Qura calendar plus user offset (−2..+2). Local moon sighting may differ.

## Fallback rules
Timeout 10 s, one retry, then fallback source (labelled), then cached copy, then an error with retry.
Responses are shape-checked; a malformed response is never cached.

## Update 2026-12-04: Quran reading module

**Still not tested live:** QuranEnc, AlQuran Cloud and the audio CDN were unreachable from the build environment.
Browser checks simulated them. Run `npm run verify:apis`, then try each reciter.

- Source order: current cached QuranEnc copy, QuranEnc, any cached copy, AlQuran Cloud, bundled surah.
  QuranEnc footnotes are shown. Its translation version is displayed and a change refreshes the cache.
  QuranEnc terms above are as recorded on 2026-12-02; the API terms page was not re-confirmed on 12-04.
- AlQuran Cloud terms page (re-read 12-04): keep text intact; name the translator; recitations remain the reciters'
  copyright, personal and educational use; it asks clients to cache audio (we rely on the browser cache only).
- Islamic Network maintainer (community forum): no explicit licence is granted for recordings. Ask before any commercial use.
- **Reciter bitrates** (Alafasy, Husary, Minshawi 128; Abdul Basit Murattal 64) come from a third party's
  published HEAD results and the CDN page, not from our own test. Full-surah files per reciter are unverified;
  the player falls back to ayah-by-ayah.
- **Bengali transliteration: not available.** The `ben-*-la` / `-lad` editions in fawazahmed0/quran-api are
  romanised Bengali *translations*, not pronunciation of the Arabic. No other verified dataset was found.
- Juz and page starts: `src/content/quranIndex.json`, from fawazahmed0/quran-api `info.json` (Unlicense),
  built by `scripts/build-quran-index.mjs`. Juz starts are checked in tests; page starts only at sample points.

## Update 2026-12-05: Hadith and Dua libraries

| Source | Used for | Terms |
|---|---|---|
| HadeethEnc.com Bengali export v1.56.0 (2026-06-12), 1,925 hadith | encyclopedia, search, daily hadith, most hadith duas | republishing allowed: no changes, credit publisher and source, state the version, keep version information, report translation notes to the source, follow new versions, no unsuitable ads |
| fawazahmed0/hadith-api | six books; iftar, Laylat al-Qadr and three other duas | Unlicense; Bengali translators unknown |
| quran-json (Tanzil) | Quran duas | see above |

- **The HadeethEnc files come from a third-party mirror** (Younes12345698/hadeethenc-mirror, pinned commit), because
  hadeethenc.com was unreachable from the build environment. The mirror's own SHA-256 is checked, which does not
  prove it matches the publisher. **Compare against the official download before public release.**
- The terms above are as quoted by that mirror (read 2026-10-14) and agree with a summary of hadeethenc.com/en/home read 2026-12-05.
- Rebuild: `node scripts/build-hadeethenc.mjs` (update the pinned URL for a new version).
- Numbers shown for these are HadeethEnc ids, not book hadith numbers. Narrator is the source's Arabic opening
  sentence (`hadeeth_intro`); there is no Bengali narrator field. Grades and takhrij are shown verbatim.
- **Bengali pronunciation:** none shown. The community dua datasets found (riadmonir/dua-api, islamicapi/masnun-dua,
  ThelightHub/dua-api) name no reviewer. OpenDua's page mentions no Bengali.
- No specific suhoor supplication was found in these sources; only narrations about suhoor are shown.
