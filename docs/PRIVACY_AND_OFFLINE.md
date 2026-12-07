# Privacy audit and offline behaviour (2026-12-05)

## Audit scope and result
Checked: all of `src/`, `public/`, `index.html`, build scripts, the built bundle, and the production dependency tree.

**Result:** no code path sends personal records anywhere. No analytics, telemetry, ads, tracking scripts,
crash reporting or cookies were found.

| Area | Finding |
|---|---|
| Requests | One `fetch` place (`services/content.ts`, `credentials: omit`, `no-referrer`; also used to download a recitation file when asked) and one audio element. GET only. |
| Hosts | quranenc.com, api.alquran.cloud, cdn.jsdelivr.net, raw.githubusercontent.com, cdn.islamic.network. Enforced by CSP. |
| Request content | Surah, hadith book/chapter, reciter/ayah. Nothing typed or recorded by the user. |
| Bundle | No `sendBeacon`, XHR, WebSocket, EventSource or `document.cookie`. Other URLs in it are library error text, XML namespaces and one user-clicked source link. |
| Library storage | Dexie uses BroadcastChannel (same device). React Router contains `sessionStorage` code for view transitions, which the app does not use (observed empty). |
| Dependencies | `npm audit`: 0 known vulnerabilities. No install scripts in production packages. Licences: MIT, ISC, Apache-2.0, BSD, 0BSD, CC0, OFL (fonts, bundled locally). This was a pattern and metadata check, not a line-by-line review of library source. |
| Browser storage | IndexedDB `ramadan-personal`, `ramadan-content`; LocalStorage `rc-preferences`. Not encrypted. |
| Cache Storage | Only files listed at build time. No cross-origin responses, audio or personal data. |

### Fixed during the audit
- Spell check and writing suggestions are off: enhanced spell check in some browsers sends typed text to the vendor.
- Autocomplete is off on personal text fields.
- "Delete all data" removes the preferences key (it used to rewrite defaults), removes encyclopedia files saved on demand,
  and reloads this and other open tabs.
- CSP now also sets `worker-src`, `manifest-src` and `frame-src`.

`src/privacy.test.ts` fails if a new request path, host, storage use or tracking package appears. It matches text patterns, so it is a guard, not proof.

## What works offline
Requires one successful online visit over HTTPS (or localhost), long enough for about 3.6 MB to be saved.
Settings shows when that has happened.

| Content | Offline |
|---|---|
| Tracker, planner, journal, goals, progress, report, settings, privacy | Yes |
| Prayer times, qibla, Hijri calendar, city search | Yes (device location may fail without a network or GPS) |
| Duas; surahs 1, 67, 93–114; Bukhari chapter 30 | Yes |
| Other surahs and six-book chapters | Only after opening each once |
| Daily hadith, encyclopedia reading and search | After "Save for offline" (about 12 MB), or per file already opened |
| Recitation audio | **No** playback offline. A surah or ayah can be downloaded as a file to the device's downloads; the app keeps no copy. |
| Hadith search across the six books | Chapters saved on the device only; saving a collection is explicit and fetches one file per chapter |
| Live qibla compass | Yes (device sensor; needs HTTPS; readings are not stored or sent) |

## Updates
A new version waits until the user presses "Update now". Unchanged content files are not downloaded again.
A changed encyclopedia file is dropped and must be saved again.

## Hosting requirements
- HTTPS, on a domain of its own. On a shared origin (such as `user.github.io/project`) other pages there can read the data.
- Serve `sw.js` and `index.html` with `Cache-Control: no-cache`.
- Recommended headers (a meta CSP cannot set the first): `Content-Security-Policy: frame-ancestors 'none'`,
  `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`.
- Turn off host-injected analytics. Some hosts add scripts by default; the CSP blocks them, but disable them anyway.

## Limitations
**Privacy**
- The app host and content hosts see IP address, browser type, time and what was requested; cross-origin requests also carry the site's Origin.
- Audio requests may carry cookies that the audio host set earlier.
- Browser history holds page addresses, including dates and hadith search words; browser sync may copy it.
- No encryption or app lock. Backups and PDF reports are plain files.
- Reset cannot erase the browser's HTTP cache, history, downloaded files or device backups, and does not securely wipe disk.
- Extensions, page translation, keyboards and the operating system are outside the app's control.

**Offline and storage**
- The offline banner relies on the browser's online flag, which can stay "online" when the network is unusable.
  Screens then show their load errors after a timeout (up to about 40 s for an unsaved surah).
- Browsers may evict storage (Safari can after a period without use unless installed). Backups are the only safeguard.
- Safari and the installed app may keep separate storage on iOS; move data with backup and restore.
- Install prompt button appears only in browsers that offer one.
- PDF export uses the print dialog; some installed or in-app browsers may not provide it.
- Text typed within milliseconds of a reload can be lost.

## How it was tested
Production build served from a sub-folder in Chromium; then the server was stopped and the browser set offline.
62 checks passed: manifest and installability, 19 routes, fallbacks, backup, restore, PDF, reset, cache and storage
contents, update flow, no CSP violations, axe and 320px largest text on Settings and Privacy.
A separate fresh-install offline run covered what works without the encyclopedia download.
Quran text for one surah was **simulated**; live content and audio services were unreachable from the test environment.

**Not tested:** real phones, installing on a device, Safari, Firefox, screen readers, a deployed HTTPS host,
live APIs, the system print dialog, storage-full and storage-blocked cases.
