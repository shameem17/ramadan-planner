# Design system

Idea: a well-set Bengali almanac for one lunar month. Two signature elements carry it:
the **day arc** (prayers placed at their real clock positions, with the sun on the line)
and the **thirty moons** of the Ramadan planner. Everything else stays quiet.

## Tokens (`src/styles/tokens.css`)

### Colour
| Token | Light | Dark | Use |
|---|---|---|---|
| bg | #F7F5EF | #0F1C18 | page |
| surface | #FFFEFB | #172723 | inputs, nav, dialogs |
| sunken | #EEEAE0 | #1F312C | tracks, hover |
| ink | #102D26 | #EFECE1 | text |
| muted | #4F605A | #A9BAB2 | secondary text |
| line | #E0DBCD | #2B403A | dividers (decorative) |
| edge | #807B6A | #667F76 | control borders |
| primary / on-primary | #102D26 / #F7F5EF | #D6B56D / #14231F | selected and main action |
| night | #102D26 | #08130F | feature panels, sidebar |
| gold | #D6B56D | same | accent on night only |
| gold-ink | #6F5316 | #DCBD78 | accent text on bg |
| wash | #F1E8D2 | #2C3222 | notes, current item |
| danger | #9C2F24 | #F29B8F | destructive |

### Type
Noto Serif Bengali 600 (headings, figures), Hind Siliguri 400/600 (UI), Manrope (Latin),
Amiri (Arabic), Amiri Quran (ayat). All self-hosted.
Scale (rem): 0.8125, 0.9, 1, 1.125, 1.3125, 1.625, 2.125, 2.875, with line heights tuned for Bengali.
Never letter-space Bengali. Arabic: `.quran`, `.arabic`, `.arabic-long`, all scaled by `--arabic-scale`.

### Spacing, radius, shadow
4px grid. Page gutter 16 / 24 / 40px. Sections separated by a rule and space, not boxed.
Radius: sm 4 (fields), md 10 (controls), lg 20 (feature panels), full (chips), arch (3rem top; prayer buttons, book tiles).
Shadow: raised (selected segment) and overlay (dialog, toast) only.

### Iconography
Lucide only, 1.6 stroke, 18–22px, always with a text label or `aria-label`. No emoji.

### Themes and breakpoints
Light, dark, or follow device; applied before first paint.
sm 640 (phone landscape, tablet), md 900 (sidebar replaces bottom bar), lg 1200 (two columns).

### Motion
Framer Motion: navigation and segmented indicators slide, ticks pop, bars fill, toasts rise, the arc fades in once.
No section entrance animations. `reducedMotion="user"` plus a CSS guard.

## Components
`components/ui`: Button, IconButton, Section, EmptyState, Loading, ErrorState, Bar, Note (primitives);
Segmented; CheckRow, Stepper (controls); toast, ConfirmDialog (overlays); PageHeader; MoonPhase; DayText; TextActions.
`components/layout`: AppShell, OfflineNotice.
Built on native elements; shadcn/ui was not needed and is not installed.
