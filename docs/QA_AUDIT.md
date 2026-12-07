# Production QA audit (2026-12-06)

Base: `main` at `7b29e26` (includes PR #6, PWA and privacy).

## Verdict
**Not ready for public release.** No known crash or data-loss bug remains in what could be tested, but the live
Quran APIs and recitation audio have never been exercised, nothing has run on a real phone, Safari or Firefox,
it has not been deployed, and the Islamic content and licensing reviews are open.

## Found and fixed
| Severity | Problem | Fix |
|---|---|---|
| High | A backup with empty or array-shaped `tables` was accepted as "0 records"; confirming erased everything | Rejected unless at least one known table is present |
| High | A malformed `lastRead` value in a restored backup crashed Home | Home uses the validated reader |
| Medium | A second open tab overwrote theme, language and other settings with its old values | Tabs re-read preferences |
| Medium | Backups with impossible dates (2027-02-30) were accepted | Real calendar dates only |
| Medium | Surah search found nothing for precomposed য় ড় ঢ়; same risk in chapter search | Unicode normalisation |
| Medium | Coordinates in Bengali digits were rejected | Accepted |
| Medium | After a 29-day Ramadan, 1 Shawwal was titled "Ramadan 30" | "Ramadan 30 or Eid" |
| Low | Quick taps on a manual goal could be lost (found in code review) | Increment inside a transaction |
| Low | "Not found" and load-failure screens had no page heading | Added |
| Low | Smooth scrolling ignored reduced motion | Respects it |
| Low | Malformed hadith chapter responses could be cached | Shape checked first |
| Low | Bengali-only text in English chapter view; "1 days"; calendar source wrong when the fallback calendar is used | Corrected |

No database or backup version change.

## Test results
| Check | Result |
|---|---|
| TypeScript (strict) | Pass |
| Unit tests | 110 pass (105 before; 5 added) |
| Production build | Pass, with a large-chunk warning |
| `npm audit` | 0 vulnerabilities |
| 33 route variants: 320 px largest text (bn light, en dark), 390 px, 1280 px; axe and overflow | Pass after fixes |
| 768, 900, 1200 px overflow on main screens | Pass |
| Fresh install, empty tracker and progress | Pass |
| Existing data: refresh, browser restart, app update | Pass |
| Backup, full delete, restore; 6 invalid files | Pass after fixes |
| Location permission denied | Pass |
| Content APIs unavailable, cached copy, bundled fallback | Pass |
| Offline, including fresh install served from a sub-folder | Pass; unsaved content shows an error with retry |
| Audio: verse sequence, full-surah fallback, pause, failure, leaving the page | Pass with **simulated** audio |
| Quran success and error responses | Pass with **simulated** responses |
| Hadith GitHub fallback (Muslim chapter 13) | Real data from GitHub, served to the app by the test |
| Ramadan eve, midnight rollover, mid-month, 1 Shawwal, day navigation | Pass (simulated clock) |
| Prayer times, Dhaka, 3 dates, Karachi/Hanafi | Within 1 minute of a separate solar calculation (not an official timetable) |
| Keyboard: skip link, toggle, dialog focus and Escape | Pass |
| Manifest and Chromium installability | No errors; no install on a device |

Browser: Chromium only. The browser scripts used for this audit are not part of the repository.

Live probe from the test environment: only raw.githubusercontent.com answered. QuranEnc, AlQuran Cloud,
cdn.jsdelivr.net and cdn.islamic.network did not resolve.

## Completed features
Home, Ramadan planner, daily tracker (fasting, salah, voluntary worship, Quran, adhkar, deeds, habits, notes,
journal), goals, Quran reader with bookmarks, favorites and khatam planner, hadith encyclopedia and six books,
duas, prayer times, qibla bearing, Hijri calendar, progress and PDF report, backup/restore/delete, privacy page,
light and dark themes, Bengali and English, installable offline app.

Built but **not verified live**: QuranEnc and AlQuran Cloud text, recitation audio, jsDelivr hadith chapters.

## Incomplete
Offline recitation playback (replaced by downloading a surah or ayah); verified Bengali pronunciation.
The former gaps (live qibla compass, search across the six books, per-prayer minute offsets, Tracker and Planner
dates at Maghrib, recitation download) are now implemented; see PROJECT_STATUS.md for what was and was not
verified. Still unverified: the live audio host and hadith dataset, real phones' compass sensors, Safari, Firefox.

## Known limitations
- English UI still shows Bengali surah names and Bengali dua source lines.
- Deleting a goal or deed is immediate, with no undo.
- A stalled audio download keeps the spinner until the player is closed.
- With IndexedDB blocked, a warning shows but record screens stay on "Loading".
- Text typed within milliseconds of a reload can be lost.
- Main script is about 827 kB (266 kB gzipped); only Progress is split out.
- Storage is unencrypted and the browser may evict it.
- The Hijri date is calculated and can differ from local moon sighting.

## Before public release
1. `npm run verify:apis` on open internet, then open surah 2, play audio, open Muslim chapter 13 on the deployed site.
2. Test on Android Chrome and iPhone Safari: install, offline, audio moving between ayahs, backup, print to PDF, location.
3. Screen reader pass (TalkBack, VoiceOver) and a Firefox pass.
4. Compare prayer times with the Islamic Foundation timetable.
5. Scholar review of duas, Bengali surah names and chapter titles; compare HadeethEnc files with the official download.
6. Confirm terms for bundled Quran Bengali (quran-json/Tanzil), the unnamed hadith translators and audio use.

## Deployment
1. Node 20.19+ or 22.12+. `npm ci && npm run typecheck && npm test && npm run build`.
2. Upload `dist/` to a static host over HTTPS on its own domain. No environment variables or rewrite rules.
3. Serve `sw.js` and `index.html` with `Cache-Control: no-cache`.
4. Set headers: `Content-Security-Policy: frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`,
   `Referrer-Policy: no-referrer`.
5. Turn off host-injected analytics.
6. After each deploy, confirm the "Update now" notice appears for an existing visitor.
