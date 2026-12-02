# Design system

Idea: a well-set Bengali almanac for one lunar month. The signature element is the moon: its shape
follows the Hijri day, on a deep emerald night panel. Everything else stays quiet.

## Colour (tokens in `src/styles/index.css`)
| Token | Light | Dark | Use |
|---|---|---|---|
| bg | #F7F5EF | #14231F | page |
| surface | #FFFFFF | #1B2E28 | raised areas |
| ink | #102D26 | #F1EEE4 | text |
| muted | #52635D | #AEBDB6 | secondary text |
| line | #DDD8CA | #30463E | dividers |
| night | #102D26 | #0D1A17 | feature panel |
| gold | #D6B56D | #D6B56D | accent on night only |
| gold-ink | #76591B | #D6B56D | accent text on bg |

Brand gold on ivory is too low-contrast for text, hence `gold-ink`.

## Type
Hind Siliguri (Bengali UI), Manrope (Latin), Amiri (Arabic). Self-hosted, so no font CDN sees visitors.
Body 16px/1.7. Headings 600, never letter-spaced (breaks Bengali conjuncts). Arabic: `lang="ar" dir="rtl"`, line-height 2.1, never altered.
Amiri's suitability for Quranic annotation marks must be checked against real text in Phase 6.

## Layout
Left-aligned. Dividers and space before boxes. Radius: 4px controls, 16px feature panel.
Mobile: one column, bottom tab bar (5), 44px minimum targets. Desktop (>=900px): side rail, content max 62rem.

## Motion and pattern
No entrance animation. Motion only answers an action; reduced-motion removes it.
One eight-point-star lattice, on the night panel only, at low opacity.

## Components
Built so far: AppShell, PageHeader, SegmentedControl, MoonPhase, ErrorBoundary, OfflineNotice.
shadcn/ui (Radix) primitives are added when a feature needs them (dialog, switch, tabs).
Framer Motion and Recharts are added in the phases that use them.
