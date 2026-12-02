// Checks status, response shape and CORS headers of every planned content source.
// Sends no personal data. Run: npm run verify:apis
const origin = 'https://example.org'
const checks = [
  ['QuranEnc sura', 'https://quranenc.com/api/v1/translation/sura/bengali_zakaria/1', (j) => j.result?.length === 7],
  ['AlQuran Cloud', 'https://api.alquran.cloud/v1/surah/1/editions/quran-uthmani,bn.bengali', (j) => j.data?.length === 2],
  ['Ayah audio', 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/1.mp3'],
  ['Surah audio', 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/1.mp3'],
  ['Hadith (jsDelivr)', 'https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ben-bukhari/sections/1.json', (j) => j.hadiths?.length > 0],
  ['Hadith (GitHub)', 'https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ben-bukhari/sections/1.json', (j) => j.hadiths?.length > 0],
]
let failed = 0
for (const [name, url, shape] of checks) {
  try {
    const res = await fetch(url, {
      headers: { Origin: origin, ...(shape ? {} : { Range: 'bytes=0-1' }) },
      signal: AbortSignal.timeout(15000),
    })
    const cors = res.headers.get('access-control-allow-origin')
    const ok = res.ok && (shape ? shape(await res.json()) : true)
    // <audio> playback does not need CORS; offline audio caching does.
    if (!ok || (shape && !cors)) failed++
    console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}: HTTP ${res.status}, CORS ${cors ?? 'none'}`)
  } catch (error) {
    failed++
    console.log(`FAIL ${name}: ${error.cause?.code ?? error.message}`)
  }
}
process.exitCode = failed ? 1 : 0
