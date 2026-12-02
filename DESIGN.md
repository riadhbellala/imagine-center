# Imagine Center — Design System

> **Style: "Soft Tactile Monochrome"** — Apple-grade soft-UI minimalism.
> Cool gray canvas, white rounded sheets layered on top, near-black tactile tiles with depth,
> pill-shaped controls, two-tone headlines, one grotesk family, generous whitespace.
> **Imagine Blue is the only color**, used with restraint so it becomes the brand signal.

Source of truth for every screen, together with the visual references in `./ref`.
Tokens live in `src/app/globals.css`. If code and this file disagree, fix the code — or change
this file deliberately, never silently.

**Before every UI step:** re-read this file and re-open the relevant images in `./ref`.

---

## 0. Reference analysis (`./ref`)

`./ref` informs style and patterns only. Never copy its text, logos, brand names or images into
the app. It is never imported, never placed in `/public`, and never deployed (`.vercelignore`).

Where a reference conflicts with the brand rules it is adapted: pure black → `ink-900`, warm or
dark backdrops → cool `canvas`, any accent color → Imagine Blue, glass and 3D props → removed.

| File                                                      | What to take                                                                                                                                                                                                                                                                                                                | Where it is used                                                                                                                                                     |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `4bfafe383819c2d2ae5cce5285713de5.jpg` — hero tiles       | White r-sheet on gray; two-line 48–56px grotesk headline, gray subtext; **trio of near-black tactile tiles** (~4/5, ~28px radius, icon top-start, 2-line label bottom-start, top highlight, deep soft drop shadow); small gray **proof line** with separators below.                                                        | Homepage hero: trio = Cours de langues (dark), Étudier à l'étranger (dark), Test de niveau (**blue**).                                                               |
| `a08ee0fd471d691d906760c97274ef8e.jpg` — floating nav     | Big white pill with thick soft rim and float shadow; **active item = ink pill** with white icon + label; inactive items ink text on white; small companion pills above it.                                                                                                                                                  | FloatingNav (site), PortalTabBar, DemoSwitcher, LanguageSwitcher active state.                                                                                       |
| `bbf78c769f14295b63e50d442c733aea.jpg` — bento cards      | **Two-tone centered headline** (gray line, then black line); white cards (~20px) each with an **inset visual well** on top (light gray, concentric radius) and a 2-line title + gray description below.                                                                                                                     | Langues section (as a bento with varied spans, not three equal boxes). Card + well pattern for all marketing cards.                                                  |
| `e9f179e4391605a3918566f072493581.jpg` — carousel case    | Big white sheet (~40px) on dark; **section label pill "005 • CASE STUDIES"** above a centered headline; carousel card = **dark tactile visual tile** + info panel (title, text, link, **3 stats**) on an inset-gray card; round ink arrow buttons at the edges; peeking neighbor cards; dot pagination; ink pill CTA below. | Étudier à l'étranger carousel (dark visual + boarding-pass info "ALG → PARIS" + 3 stats + arrows). Pagination dots in ink/brand — never the reference's rainbow dot. |
| `aa0faa44df3432a9df512476a192c2eb.jpg` — dark/white pair  | A **dark card and a white card** paired and slightly overlapping/tilted, same radius, centered icon + bold question, inset pill input / round ink mic button.                                                                                                                                                               | Homepage 05 "Test de niveau": dark card (invitation) + white card (what the test gives). Tilt is optional and small.                                                 |
| `a898889744539920ab54c5a64fdaea4f.jpg` — stacked sheets   | Page built from **stacked rounded sheets** on a gray backdrop, each sheet a slightly different light tone, generous whitespace; two-tone headlines; small white pill controls; **closing sheet** "Tell me about your next project" with an ink pill + white pill pair.                                                      | Page structure (canvas + stacked white sheets, 12px apart). Homepage 06 closing contact sheet with **WhatsApp + Appeler** pills.                                     |
| `0649c25e71f1f008681ef8c550e4d28c.jpg` — phone greeting   | Phone frame on light gray; "Hey, Name" + **serif italic line** below; square white icon button; **week strip** in a white rounded card with today in an inset gray rounded square; **segmented tabs** on an inset track with ink active pill.                                                                               | Student portal: greeting + serif italic line, WeekStrip, segmented controls. Emoji in the reference is **not** carried over.                                         |
| `f1d054ac036bceda507cef2e8f81d52d.jpg` — dark calendar    | Dark rounded widget: month title, weekday row, day numbers with a **raised light circle on the selected day**, small dots under days with events; a **white list nested inside** (concentric radius) with title + gray time range + chevron, hairline divider.                                                              | Dashboard weekly schedule widget. Chevrons flip in RTL.                                                                                                              |
| `download.png` — dashboard                                | Floating **white sidebar panel** with ink active pill; big two-line page title; segmented "Jour/Semaine/Mois" control; mix of **white cards and dark tiles** in one grid; schedule rows as ink pills; KPI card with big % and thin line chart; round ink icon buttons in the top bar.                                       | Dashboard shell (floating sidebar, topbar), overview grid with one dark KPI tile, segmented filters. Glass/frosted panels and stone/3D props are **not** used.       |
| `139858f3862eca7a27d4d594de8daebd.jpg` — tablet marketing | Huge tight grotesk headline; full-bleed rounded photo band with a **white card overlapping it, stacked over a dark card**; icon + title feature list; ink pill CTA; **black footer slab** under the last white sheet.                                                                                                       | Overlap pattern for study-abroad / hero imagery in later steps; SiteFooter as an ink-900 sheet. Low-contrast gray copy and icons-in-circles are **not** used.        |

---

### Homepage references (`./ref/homepage`)

| File                                      | What to take                                                                                                                                                                                    | Where it is used                                        |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `original-0d2f4a43….mp4` — TruCourt video | Colored hero block with headline + wide rounded photo; "why" bento whose cards **tilt (≈−1.5°) and lift on hover**; application form whose **fields fly in scattered and settle into place**.   | Hero blue block, Why bento tilt, Booking form assembly. |
| `3e0dae1a….jpg` — tennis programs         | Program cards: tag pills on top, big tight title, one line, **photo filling the bottom with a pill CTA inside it**; ink round prev/next arrows at the header's end.                             | Languages catalog carousel.                             |
| `173459772….jpg` — LabAcademy             | Colored course cards with arrow buttons and a **progress track under the carousel**.                                                                                                            | Carousel progress bar.                                  |
| `930e3ece….jpg` — Shinta                  | Dark card with a **looping hand-drawn line**, white pill CTA with an **attached round arrow button**, paired with a big photo card; footer with **outlined pill nav** and a **giant wordmark**. | Placement-test band, SiteFooter.                        |
| `fdd2e5ec….jpg` — visual-core bento       | Photo cards mixed with colored text cards and a **big stat card**.                                                                                                                              | Why bento.                                              |
| `b0cc5555….webp` — bilingual school       | Floating nav pill over a photo hero, two pill CTAs.                                                                                                                                             | Hero CTA pair, floating nav.                            |
| `3d7ded00….webp` — PlayGrow               | A brand-colored hero block holding the photography.                                                                                                                                             | Hero "blue block" concept (its purple is **not** used). |

| `ref/hero/23570d8e….jpg`, `621cddd4….jpg` — Topspin / Strider | Full-bleed photo hero in a rounded frame, **a line crossing the photo**, one white floating card with two-tone text. | Hero photo window: journey line + "Niveau estimé B1" card. |
| `ref/hero/ffd9d36f….jpg` — Charter, `d3e29a5a….jpg` — essence | **Images and pills set inline inside a giant headline**, connected by a line. | Hero headline photo capsules + brand loop. |
| `ref/hero/f88ad13d….jpg` — tennis "Move faster" | Type and image interlocked, image breaking into the words. | Same principle as the capsules. |
| `ref/hero/40afff23….jpg`, `df2d9af3….jpg` — gradient-glass heroes | Not used (gradients, glass and blur conflict with the system). | — |

All palettes in these references are replaced by Imagine tokens (ink, Imagine Blue, sky).

---

## 1. Color — 60 / 30 / 10

| Role           | Share | Token               | Value     | Use                                                                             |
| -------------- | ----- | ------------------- | --------- | ------------------------------------------------------------------------------- |
| Canvas         | 60%   | `bg-canvas`         | `#EEEFF2` | Page background                                                                 |
| Surface        | 60%   | `bg-surface`        | `#FFFFFF` | Sheets, cards, pills                                                            |
| Surface inset  | 60%   | `bg-surface-inset`  | `#F5F6F8` | Wells, segmented tracks, inputs, hovers                                         |
| Ink 900        | 30%   | `ink-900`           | `#0E1220` | Headings, tactile tiles, footer, active pills                                   |
| Ink 800        | 30%   | `ink-800`           | `#1A1F2E` | Tactile tile gradient top, dark hover                                           |
| Ink 600        | 30%   | `ink-600`           | `#4A5063` | Body text, labels, small muted text                                             |
| Ink 400        | 30%   | `ink-400`           | `#7D8498` | Muted half of two-tone headlines — **≥24px only**                               |
| Ink 300        | —     | `ink-300`           | `#9097A8` | Non-text only (chart series, strokes); muted text on ink                        |
| Ink 200        | —     | `ink-200`           | `#C9CDD6` | Chart series, dashed wireframe borders; body text on ink                        |
| Line           | —     | `line`              | `#E6E8EC` | Hairline dividers                                                               |
| Imagine Blue   | 10%   | `brand` / `primary` | `#3550DC` | Primary CTA, links, the highlighted word, chart primary, ONE blue tile per page |
| Brand hover    | —     | `brand-hover`       | `#2B44C4` | Primary hover                                                                   |
| Brand 50       | —     | `brand-50`          | `#EEF1FD` | Brand pill background, selection                                                |
| Sky (blue-100) | —     | `bg-sky`            | `#DCE2FB` | Secondary card color (Poles, catalog, bento, booking sheet)                     |

**Card palette for variety:** ink tile · blue tile · sky · white · photo. **Never two identical colored cards side by side** (horizontally or stacked).

> **Deviation (accessibility):** the brief's `ink-400 #9097A8` reaches only 2.9:1 on white,
> which fails AA even for large text. `ink-400` is therefore `#7D8498` (4.0:1 on white,
> 3.2:1 on canvas). `#9097A8` is kept as `ink-300` for charts and non-text strokes.

### Status — small doses only

Pills use a 10% tint background and a darker same-hue text so they pass 4.5:1.

| Status  | Base (dots, icons) | Tint (pill bg)  | Ink (pill text)         |
| ------- | ------------------ | --------------- | ----------------------- |
| success | `#16A36B`          | `success / 10%` | `#0E7A4F` `success-ink` |
| warning | `#D98A0B`          | `warning / 10%` | `#8F5A05` `warning-ink` |
| danger  | `#E0344B`          | `danger / 10%`  | `#B51F33` `danger-ink`  |

### Charts

Series order: `chart-1` `#3550DC` · `chart-2` `#0E1220` · `chart-3` `#9097A8` · `chart-4` `#C9CDD6`.

### Gradients

No other colors. **No gradients except the two tactile-tile gradients** (§4).
Brand blue stays **≤10% of any screen**.

### shadcn mapping

`background → canvas`, `foreground → ink-900`, `card/popover → surface`, `primary → brand`,
`secondary → surface`, `muted/accent → surface-inset` (shadcn's "accent" is a hover surface,
not a brand color), `muted-foreground → ink-600`, `destructive → danger`, `border/input → line`,
`ring → brand`, `sidebar → surface` with `sidebar-primary → ink-900` (active pill).

---

## 2. Typography

| Script | Everything                      | Accent phrase (one per page) |
| ------ | ------------------------------- | ---------------------------- |
| Latin  | Instrument Sans 400 / 500 / 600 | Instrument Serif, italic     |
| Arabic | IBM Plex Sans Arabic 400–700    | Noto Naskh Arabic (upright)  |

Tokens: `--font-sans`, `--font-accent`. Both switch to the Arabic families under
`[dir="rtl"]`. Maximum **two families per script**. Loaded with `next/font/google` in
`src/lib/config/fonts.ts`.

### Scale

| Utility        | Size / line-height                    | Weight | Tracking |
| -------------- | ------------------------------------- | ------ | -------- |
| `text-display` | `clamp(3rem, 6vw, 5rem)` / 1.0        | 500    | −0.04em  |
| `text-h1`      | 56 / 1.05 (clamped from 40 on phones) | 500    | −0.035em |
| `text-h2`      | 44 / 1.1 (clamped from 32)            | 500    | −0.03em  |
| `text-h3`      | 28 / 1.2 (clamped from 24)            | 500    | −0.02em  |
| `text-h4`      | 20 / 1.35                             | 500    | —        |
| `text-body-lg` | 18 / 1.6                              | 400    | —        |
| `text-body`    | 16 / 1.6                              | 400    | —        |
| `text-small`   | 14 / 1.5                              | 400    | —        |
| `text-caption` | 12 / 1.4                              | 500    | —        |

- Negative tracking is reset to 0 in Arabic.
- **Two-tone headline** (`TwoToneHeading`): first part `ink-400`, second part `ink-900`
  ("Votre rêve, / notre inspiration."). Optionally ONE word in brand blue **or** ONE
  serif-italic phrase (`font-accent-italic`) — never both in the same headline. The serif
  phrase appears **once per page**.
- Max line length **65ch** (`measure`). **Tabular numerals** in tables, KPIs and stats.
- **Dashboard base size 14px.**

---

## 3. Shape

| Token           | Value | Use                                                   |
| --------------- | ----- | ----------------------------------------------------- |
| `rounded-pill`  | 999px | Buttons, tabs, chips, nav, segmented controls         |
| `rounded-input` | 12px  | Inputs, inner wells inside cards, list items in menus |
| `rounded-card`  | 20px  | Cards, dropdowns, wireframe blocks                    |
| `rounded-tile`  | 28px  | Tactile tiles, floating sidebar, sheets/dialogs       |
| `rounded-sheet` | 40px  | Page sheets, footer, phone frame                      |

These are the only radii (`--radius-*` defaults are removed in the theme).
**Concentric rule:** inner radius = outer radius − padding. Examples: sheet 40 with a 12px-padded
child → 28 (tile); card 20 with an 8px-inset well → 12 (input); dropdown 20 with 8px padding →
items 12.

---

## 4. Depth

Soft, layered, low opacity. Default shadows are removed; only these exist:

| Token / utility | Value                                                                                                                               | Use                                           |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `shadow-soft`   | `0 1px 2px rgba(14,18,32,.04), 0 8px 24px -12px rgba(14,18,32,.10)`                                                                 | White pills, cards                            |
| `shadow-float`  | `0 2px 4px rgba(14,18,32,.04), 0 24px 48px -24px rgba(14,18,32,.18)`                                                                | Floating nav, sheets on hover, dialogs, menus |
| `tile-dark`     | `linear-gradient(180deg,#1A1F2E 0%,#0E1220 100%)` + `inset 0 1px 0 rgba(255,255,255,.08)` + `0 20px 40px -20px rgba(14,18,32,.45)`  | Dark tactile tiles                            |
| `tile-blue`     | `linear-gradient(180deg,#4361E8 0%,#3550DC 100%)` + `inset 0 1px 0 rgba(255,255,255,.18)` + `0 20px 40px -20px rgba(53,80,220,.45)` | The ONE blue tile per page                    |
| `pressable`     | `:active` → `translateY(1px)` + `shadow-pressed`                                                                                    | Every button, pill, tile link                 |

No glows, no glass, no backdrop blur. Overlays use an ink scrim (`bg-overlay`).

---

## 5. Layout & grid

- **Page = gray canvas**; content lives in stacked white sheets (`PageSheet`, `rounded-sheet`, padding **64 desktop (≥1280) / 40 tablet / 24 mobile** via `sheet-pad`), **12px apart and 12px from the viewport — 8px on phones** (`page-frame`, `--frame-gap`).
- Breakpoints: mobile < 768 (`md`), tablet 768–1279, desktop ≥ 1280 (`xl`).
- Inside sheets: `Container` max **1120px**, 12 columns, gutter **24**.
- Rhythm between blocks inside a sheet: **96 desktop / 64 mobile** (`block-gap`).
- **Bento grids** with varied spans for feature groups — never three identical boxes in a row
  without a reason.
- **No labels above headings.** No eyebrows, no numbered pills, no badges: the heading carries the section, with the brand line drawn behind it.
- Spacing scale (8pt): **4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 96, 128**
  (Tailwind `1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 24, 32`). Inner spacing ≤ outer spacing.
- Mix start-aligned editorial headings with structured grids; never center everything.
- **Dashboard:** canvas background; sidebar is a floating white panel (`rounded-tile`, 12px inset,
  260px wide); content cards white `rounded-card`, padding 24, **gap 16**.

---

## 6. Motion & Interaction

### Principles

- **Every motion has a purpose:** guide the eye, confirm an action, or show a relationship. No
  decoration-only loops (except the gentle idle float of hero fragments and the marquee).
- **Interruptible by default:** hover, expand, tabs and nav are state-driven with springs or CSS
  transitions — never `@keyframes`. Reversing mid-animation continues from the current value.
- **Origin-aware:** things grow from where they come from. Button fills expand from the pointer
  entry point and collapse toward the exit point; the test CTA floods from its end-side circle;
  the mobile menu scales from the menu button's corner; pole content enters from the side the
  card grows toward; everything mirrors in RTL.
- **Only animate** transform, opacity, filter (blur) and clip-path — plus the controlled
  `flex-grow` of the Poles pair. Blur only on small or entering elements.
- **Reduced motion:** `useReducedMotion` → short opacity fades; Lenis, parallax, floats, marquee,
  magnetic and pointer effects are disabled. `MotionConfig reducedMotion="user"` is set globally.
- **Hover-only effects** (FocusGroup blur, Spotlight, DragCursor, Magnetic, pointer parallax,
  hidden-until-hover content) only on `(hover: hover) and (pointer: fine)` — the `can-hover:`
  variant. Touch shows revealed content by default; keyboard focus reveals it too.

### Tokens

| Token             | Value                       | Use                                    |
| ----------------- | --------------------------- | -------------------------------------- |
| `ease-out`        | `cubic-bezier(.2,.8,.2,1)`  | Entrances, hovers                      |
| `ease-in-out`     | `cubic-bezier(.65,0,.35,1)` | On-screen travel (plane, curve)        |
| `duration-micro`  | 150ms                       | Press, color                           |
| `duration-ui`     | 220ms                       | Hover, toggles, tabs                   |
| `duration-slow`   | 500ms                       | Expand / collapse                      |
| `duration-reveal` | 600ms                       | Section entrances, image zoom          |
| `duration-hero`   | 900ms                       | Hero headline mask, wordmark           |
| `SPRING.snappy`   | stiffness 420, damping 34   | Hover, press, tabs, shared pills       |
| `SPRING.smooth`   | stiffness 180, damping 26   | Expand, layout                         |
| `SPRING.float`    | stiffness 60, damping 18    | Parallax follow, magnetic, drag cursor |
| Stagger           | 50–70ms                     | Words, list items                      |

JS tokens live in `src/lib/config/motion.ts`; motion runs through `LazyMotion` + `m` components
(features loaded lazily — `domMax`, required by the shared-layout pills).

### Reusable components (`src/components/motion/`)

| Component                   | What it does                                                                                                                                                                                                                                                                                                                                                |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SmoothScroll`              | Lenis (lerp 0.1) on public pages; anchors scroll with the nav offset (`NAV_OFFSET`).                                                                                                                                                                                                                                                                        |
| `Reveal`                    | Fade + rise 24px (or slide from start/end) + blur 8px → 0, once at 30% visibility.                                                                                                                                                                                                                                                                          |
| `SplitText`                 | Words rise out of overflow-hidden masks (y 110% → 0), staggered; Arabic-safe (splits on spaces).                                                                                                                                                                                                                                                            |
| `RevealHeading`             | Two-tone heading built from SplitText; optional serif-italic last phrase.                                                                                                                                                                                                                                                                                   |
| `RollingLabel`              | Label duplicated vertically; rolls up on hover/focus of a `group/roll` parent.                                                                                                                                                                                                                                                                              |
| `FillButton`                | Pill whose hover fill grows from the pointer entry point and collapses toward the exit; rolling label; arrow nudges 3px in reading direction; press 0.97. Variants primary · dark · light · outline · outlineLight. Hover fills: primary → ink, dark → brand, light/outline → ink, outlineLight → white; filled variants also lift 1px with `shadow-float`. |
| `Magnetic`                  | Pulls its child ≤6px toward the cursor. Hero primary CTA only.                                                                                                                                                                                                                                                                                              |
| `SpotlightCard`             | Soft radial highlight + 1px edge highlight following the pointer (white 7% on dark, brand 6% on light).                                                                                                                                                                                                                                                     |
| `FocusGroup` / `FOCUS_ITEM` | Signature attention hover: siblings → 55% opacity, 0.985 scale, 2px blur; hovered item lifts 6px with `shadow-float`.                                                                                                                                                                                                                                       |
| `AnimatedUnderline`         | Underline draws from the start edge on hover, retracts toward the end edge on leave.                                                                                                                                                                                                                                                                        |
| `CountUp`                   | Counts up once in view; final value server-rendered; DOM updated directly (no re-renders).                                                                                                                                                                                                                                                                  |
| `BrandCurve`                | The brand line as a section background (`PageSheet curve={…}`): stretches to its box with a constant pixel stroke (non-scaling-stroke) and draws once in view (or on mount) **through a mask stroked in SVG units** — never animate `pathLength` directly on a non-scaling stroke: its dash is measured in screen pixels and the line stops short.          |
| `ScrollDrift`               | Depth on scroll: the hero headline sinks a little and fades as it leaves.                                                                                                                                                                                                                                                                                   |
| `FlapCell`                  | One split-flap character (adapted from 21st.dev "Split Flap Display" by harshjadhavconnect), restyled to tokens, playable and replayable.                                                                                                                                                                                                                   |
| `DragCursor`                | 72px ink "Glisser" circle following the pointer over the carousel; squeezes on press.                                                                                                                                                                                                                                                                       |

### Typography works harder

- Hero display `text-hero`: `clamp(3.5rem, 8.5vw, 8rem)`, line-height 0.92 (1.12 in Arabic),
  tracking −0.045em (0 in Arabic), weight 500.
- Section headings always two-tone; ONE Instrument Serif italic phrase per section group
  ("école." in Why Imagine).
- Heading/body size contrast ≥ 3:1. Body never wider than 60ch. Numbers are heroes (h1/display,
  tabular).

### Hierarchy & eye path

- Each section: one dominant element, one supporting text, one action. Z-pattern on the hero,
  F-pattern on content sections. Max ONE primary blue action per viewport.
- Alignment rhythm varies: start-aligned · split heading (title start, helper at end) · ink sheet
  · bento · centered only once (test band).

### Cards

- Calm by default, rich on hover: at rest title + one line + max 2 tags; secondary details and
  CTAs reveal on hover/focus (always visible on touch).
- Padding 24, gap 12. White cards on white sheets use a 1px `line` border; everywhere else none.

---

## 7. Icons & imagery

- **Lucide**, stroke **1.75**, **20px** (16px in tables), ink or white.
  Directional icons (arrows, chevrons) **flip in RTL** (`rtl:-scale-x-100`).
- Real photos of the center only, slightly desaturated, inside `rounded-card`/`rounded-tile`
  frames. Always `next/image`.
- No stock 3D blobs, no emoji icons, no icons inside generic colored circles, no illustration packs.

---

## 8. Components

| Component         | Spec                                                                                                                                                                                                                    |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Button            | Pill, **h48 public** (`size="lg"`) / **h40 dashboard** (`size="default"`), weight 500. `default` = brand/white (max **one primary per view**), `dark` = ink/white, `secondary` = white + `shadow-soft`, `ghost` = text. |
| Segmented control | `Tabs`: inset track + ink-900 active pill with white text (`variant="default"`), or white active pill (`variant="light"`, dense UI).                                                                                    |
| Floating nav      | White pill, `shadow-float`, active item = ink pill.                                                                                                                                                                     |
| Input             | h48, `rounded-input`, `surface-inset` bg, no heavy border, label **above**, helper **below**, error = icon + message, brand focus ring.                                                                                 |
| Card              | White, `rounded-card`, `shadow-soft`, padding 24; optional inset visual well on top (`surface-inset`, `rounded-input`, 8px from the card edge).                                                                         |
| Tactile tile      | `TactileTile`: `rounded-tile`, icon top-start, 2-line label bottom-start, aspect ~4/5, `dark` or `blue`.                                                                                                                |
| Pill              | `Pill`: non-interactive chips (`surface`, `inset`, `dark`, `brand`).                                                                                                                                                    |
| Table             | Row **56px**, hairline dividers (`line`), hover `surface-inset`, numbers end-aligned + tabular, status as tinted pills (`Badge`).                                                                                       |
| KPI               | Label caption (`ink-600` — AA at 12px), value `text-h2` tabular, delta pill. One KPI may use the dark tactile tile.                                                                                                     |
| Focus ring        | 2px brand, 2px offset, on **all** interactive elements (`focus-ring` + global `:focus-visible`).                                                                                                                        |

---

## 9. Signatures (memorability)

1. **Hero trio of tactile tiles**: Cours de langues (dark), Étudier à l'étranger (dark),
   Test de niveau (blue).
2. **Two-tone headlines** + **one serif italic phrase per page**.
3. **Boarding-pass detail** in study-abroad cards: "ALG → PARIS" + perforated divider.
4. **CEFR level ring**: brand-blue circular badge (e.g. "B1").
5. **The brand line** — the loose hand-drawn stroke that loops back on itself (first seen behind "Quel est votre niveau ?"). It is the **background of every section**, drawn behind the writing (`BrandCurve`, three cuts a/b/c, drawn once in view): brand blue at 13% on white, 20% on sky, white at 12% on ink. At hero scale it becomes the **journey line** the plane flies along across the photo.
6. **Departures board** — a split-flap board (ALG → PAR, BER, IST, YUL) that flips into place in view and re-flips a row on hover.
7. **Photo capsules in the hero headline** — the dream (a student) and the destination (Paris) set inline with the type.

---

## 10. Anti-slop rules (mandatory)

- **No eyebrows, label pills, section numbers or badges above headlines.** No `·`-joined meta strings — list items separated by space. Trailing arrows only on the hero's primary action and true link affordances (card links, round arrow buttons). No infinite marquees.
- No purple/indigo gradients, gradient text, glassmorphism/backdrop blur, neon glows, random
  accent colors.
- No emoji icons, no icons inside generic colored circles, no stock illustration packs.
- No unstyled default shadcn look — every component uses the tokens above.
- No generic AI copy ("Unlock your potential", "Elevate", "Seamless", "Revolutionize"). Copy is
  specific to Imagine Center, short, concrete, in French and Arabic.
- No centered-everything layouts; start-aligned editorial headings + structured grids.
- No inconsistent radii or spacing; everything snaps to the scales; concentric radii always.
- No fake precision, invented testimonials or claims — placeholder content is clearly marked
  (e.g. "Adresse à confirmer", "à fournir par le client").
- Max 2 type families per script. Max 1 primary CTA per view. Brand blue ≤10% of the screen.

---

## 11. Accessibility & RTL

- **WCAG AA**: 4.5:1 text, 3:1 UI. `ink-400` only for ≥24px or non-essential text; small muted
  text uses `ink-600`.
- **Logical properties only**: `ms/me`, `ps/pe`, `start/end`, `text-start/end`, `border-s/e`,
  `rounded-s/e`. Never `left/right`, `ml/mr`, `pl/pr`, `text-left/right`. (Exception: Radix
  `side="left|right"` on Sheet, which is chosen from the reading direction in code.)
- **Western digits** in both locales (`ar-DZ-u-nu-latn`).
- Full keyboard support; Radix `Direction.Provider` gives correct arrow-key order in RTL.
- Semantic HTML, one `h1` per page, labelled landmarks, skip link to `#main`.

## 12. Poles — interactive details

- Hovering, focusing or tapping a **language chip** previews it: the photo panel crossfades
  (opacity + 1.06 → 1 + blur) to that language and a caption pill names it.
- Hovering a **destination chip** re-routes the boarding pass (the code rolls: ALG ✈ BER) and
  previews the city photo. Chips are real buttons (`aria-pressed`).
- Facts are an icon list (brand-blue Lucide icons), not pills. Stepper steps brighten on hover.

## 13. Placement test (focus mode)

- Route group `(focus)`: canvas only, no floating nav or footer. Top bar = logo pill (home) ·
  progress · "Quitter" (ghost FillButton; confirm dialog scales out of the button when a test is
  in progress).
- One white `rounded-sheet` card at a time, max 680px, padding 48 / 24. The brand line runs behind
  the intro and result cards.
- Options: `rounded-card` inset buttons (min 60px) with A–D badges; selected = sky + 2px brand
  inset ring, badge pops on the snappy spring. Keyboard: A–D / 1–4, arrows, Enter.
- Screens move direction-aware (next enters from the end side, back from the start; mirrored in
  RTL) with blur, on the smooth spring. English test content stays `dir="ltr"`.
- Result = the peak moment: ring draws to the weighted score, the level lands like a stamp,
  skill bars fill, recommended course (sky SpotlightCard), then the shared BookingForm pre-filled.
  Any click during the first ~1.8s skips straight to the final state.

## 14. Dashboard (owner overview)

- Same brand, denser: 14px base, white `rounded-card` cards with `shadow-soft` on the canvas
  (padding 20/24, gap 16), FillButton `size="md"` (40px), same springs, spotlight and FocusGroup.
- Order of reading: greeting + date · period switch + "Nouvel étudiant" → insights strip (the
  sales argument: one blue tile, two sky) → KPI row (money on the dark tactile tile) → revenue +
  sources → weekly schedule + next level → recent payments.
- Charts (dataviz skill): collected = brand bars (≤24px, 4px rounded top, square base); expected =
  dashed ink target line with dots (a different mark — the validator fails ink-300 as a series
  colour: chroma floor + 2.9:1 contrast). Months outside the selected period recede to 35%;
  hovering a bar dims the others. Custom tooltip in card style; an sr-only table carries the data.
  Colours are read from CSS tokens at runtime (`useCssVar`).
- Sources: ranked bars (never a pie), leader in brand, others ink-300 with visible labels,
  one computed takeaway sentence.
- Toasts: sonner, unstyled + tokens (ink card, r-card, shadow-float), from the inline-end corner.
- Data: everything from `lib/data` (seeded mock, `DEMO_TODAY = 2026-11-28`); numbers in insights
  and KPIs are computed by selectors, never hardcoded.

## 15. Dashboard UX — hierarchy, grouping, folding

- **Order of operations** (overview): 1. _À traiter_ (insights + end-of-level list, folded) → 2. _Aujourd'hui_ (week schedule + "Faire l'appel") beside _Élèves_ (active / at-risk tiles +
  sources, folded) → 3. _Finances_ (money tiles + chart under one period switch) → 4. _Activité récente_ (folded).
- **Group by relationship**: each cluster has a plain heading on the canvas (`SectionTitle`, no
  eyebrow); a control that only affects one cluster sits in that cluster's heading (period switch
  → Finances).
- **Fold secondary content** with `Disclosure`: a card whose header shows the gist while folded
  (`summary`), height via grid-rows (interruptible), chevron turns, content `inert` when closed.
  Insight CTAs open and scroll to their disclosure.
- **⌘K / Ctrl+K** opens the command palette everywhere in the dashboard (cmdk): actions, pages,
  students (name or phone → payment sheet), groups (→ attendance). The topbar search is its
  trigger and shows the shortcut.
- **Payments & attendance**: filters live in the URL (`status`, `group`, `q`, `month`, `student`,
  `record`, `rollcall`); every mutation is optimistic with an "Annuler" toast (demo store);
  the action that matters most comes first (À contacter before the grid; unpaid rows sorted first).

## 16. Student portal (/portal)

- **Shell:** ≥ lg = presentation column (two-tone h1, three persona points, persona segmented
  control) beside the 390×844 `PhoneFrame` (r-sheet 40 = screen r-tile 28 + 12 bezel), gentle
  pointer tilt ≤ 4deg on the float spring (off for touch / reduced motion). < lg = full-screen app
  with safe areas; the persona switch lives in the avatar (profile) menu.
- **Inside the phone:** canvas screen, decorative status bar (desktop only), floating
  `PortalTabBar` (active = ink pill icon + label, inactive = icon + aria-label, press 0.95).
  Sheets portal into the screen (`PortalSheet`), toasts render top-center inside it.
- **Personas:** `?persona=languages|abroad` (default languages). Tabs: Accueil · Cours ·
  Bibliothèque · Paiements / Accueil · Dossier · Documents · Messages. Tab content enters from the
  side of travel (mirrored in RTL).
- **Mobile sizing:** body 15–16px, targets ≥ 44px, card padding 16–20, gap 12, one primary
  action per screen.
- **Library reader:** read-only, watermarked per student, no download / selection / context menu.

## 17. Landmark cards (homepage 03) & poles refresh

- **Landmark card:** `tile-deep` (brand → `brand-deep` #1E3594), line skyline at 12% white,
  torn off-white strip (`torn-top`, −3deg), `grain`, cut-out landmark rising ~26% above the card
  (≈19% on phones), mixed-weight title (600 uppercase + 400 at 70%; Arabic 700 / 300),
  flag chips (`FlagCircle`), white bottom panel (r-card inside r-tile) that unfolds on hover/focus.
  Fine pointer: tilt ≤ 6deg, per-layer parallax, landmark lift 1.08. Touch / reduced motion: static,
  panel open. Carousel viewport carries the pop-out room (pt-24 / md:pt-36).
- **Poles:** collapsed face = icon + plus on top, flag stack + horizontal title + one line at the
  bottom over a lightly blurred photo; spotlight follows the pointer. Languages panel: fact tiles,
  flag chips that turn the visual into the landmark poster; abroad: flag chips, step tiles.
- **Brand line:** "Imagine more, achieve [more]." (English in both locales, `HighlightWord`) in
  the footer, with the tagline under it.

## 18. Public navigation — corner nav + morph menu

- No bar. Fixed corners (top 20, inset 24 / 16): start = logo pill (wordmark collapses to the mark
  while scrolling down past 200px) + section indicator pill (after the hero, label rolls);
  end = language switch pill, "Passer le test" (after the hero, hidden over the test band),
  menu button (scroll-progress ring, lines → X, magnetic 4px, rolling "Menu").
- Menu: brand panel grown from the button with a clip-path morph (smooth spring, reversible);
  page behind scales to 0.98 around the viewport centre + ink/30 overlay; Lenis stopped.
  Huge links (number + word-mask reveal, focus language on hover), preview card, contacts,
  slogan, language + CTA row. Radix Dialog for focus trap / Escape / focus return.
- Dashboard, portal and the placement-test header are untouched.

## 19. Hero — "The portal"

**Rule: max 6 elements, one focal path.** Eyebrow · flag selector ("Dites-le en" + 5 flags) ·
giant greeting · blue portal with the students · one sentence (the h1, h3 size, ink) · actions
(blue "Passer le test de niveau" + rolling underline link). Nothing else — stats live in the
Poles section, study abroad in the menu and the Poles section.

**Hierarchy:** 1 greeting word → 2 portal + students → 3 sentence → 4 actions; eyebrow and
selector are small metadata. Eye path (Z): eyebrow → word → into the blue → faces → the
hand/gaze leads back to the sentence and the CTA.

**Geometry (single source of truth):** `.hero-portal` CSS variables (`--portal-x-start`,
`--portal-top-start`, `--portal-top-end`, `--portal-radius`) read by
`features/marketing/lib/portal-geometry.ts`, which builds every dependent shape: the portal
path, the word colour split (ink outside / white inside, even-odd clip), the students' strip
(clipped on the sides and bottom, open at the top so heads break out) and the path end.
Mirrored in RTL.

**Rule: text must never be drawn over a face.**

**Stacking (back → front):** canvas → blue panel → white word layer (inside the panel) → ink word
layer (outside) → students (soft drop shadow 0 20px 40px ink-900/18%) → path dot/pulse → chip →
UI. Letters pass behind the students' bodies; the colour split stays exactly on the panel edge.

Defaults: portal from 52% of the width, top edge 34% → 22% of the hero height.

**Word (desktop):** starts at the content edge (eyebrow x) and ends at one target point, panel
start + 18% of the panel width, for every greeting. Each greeting gets its own size: base
`GREETING_DESKTOP_SIZE` scaled so its measured width (glyph spans + the period, same structure
as `GreetingWord`) fills the span, floor 6rem, no ceiling (short words reach ~23rem at 1440 so
they still cross into the blue). The scale animates on a wrapper (spring) with the letter roll;
both colour layers share it. The baseline sits at the students' chest (`studentsArt.chest`) or
lower so the tallest greeting clears the selector by 40px. The period is a real "." in the same
run (brand on white, white on blue).

**Path:** flag → a lane just under the selector → down the content gutter (before the word) →
24px under the lowest descender → rises to the waving hand only past the word's end. It never
crosses a letter; the dot pulse stays at the hand.

**Students:** desktop 85% of the portal width, anchored to the end side, starting past the
word's end (their start cut has a 16px soft edge, over blue only — no smear on letters); faces
inside the stage; heads ~11% of the hero above the edge (10% on phones), ≥ 48px under the nav.
Their bottom fades into the blue 68px above the panel bottom (all sizes). Phones: full portal
width, stacked under the content. Above the edge they go through an alpha threshold filter.

**Chip:** "Petits groupes A1 → C1", solid white, ink text, `shadow-soft`, panel bottom-start
corner (24px inset), on clean blue. Everything rests at 100%
opacity; scroll-driven fades start after 5% of the track.

Cycle 3.6s: flag → dot travels the dotted path (ink 28% / white 45%) to the waving hand
(`studentsArt.hand`) → ring pulse → word rolls at ~70%.
`pin:` (motion allowed; phones ≥700px tall, larger screens ≥760px tall): the portal straightens
and grows into the classroom window + caption. Phones: stacked, word in full ink, portal under
the content (geometry measured from the content bottom) with heads popping out.

## 20. Courses — /cours, /cours/[slug] and the card → course transition

- **One card:** `features/courses/components/LandmarkCard.tsx` is the homepage carousel card, the
  /cours grid card and the "other languages" card (data from `useLandmarkCards`).
- **Transition:** clicking a card records its rect (`course-transition.ts`) and soft-navigates
  to `/cours/[slug]`, which the `@modal` slot intercepts (`@modal/(.)cours/[slug]`). The overlay
  (Radix Dialog: focus trap, Escape, aria-modal; Lenis paused) grows a "ghost" deep-blue tile from
  the card rect to the course header rect (spring, ~650ms) while the canvas sheet rises; the page
  fades in once the header settles. Closing reverses into the card (still mounted underneath)
  then `router.back()`. No card / reduced motion → crossfade. Direct visits render the same
  `CourseView` as a full page.
- **Course page:** header (the expanded card) → essentials on hairlines → level path (A1 → C1,
  CEFR line) → available groups (filters in the URL, layout reflow, reservation sheet with the
  BookingForm) → test band → included bento + FAQ → other languages.
