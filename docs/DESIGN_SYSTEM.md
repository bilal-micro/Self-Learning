# Design System — Interactive Algorithms Tutors (tutor + tutor_cs301)

Single source of truth for both tutors. Motion tier: **Tier B (High-Velocity Learning Workspace)**.

## 1. Personas & Daily Routine

| Persona | Role & Goals | Proficiency | Daily Routine & Context | Derived UX Decisions |
| :--- | :--- | :--- | :--- | :--- |
| **CS Student (Primary)** | Study algorithms lectures, trace dry-runs, pass micro-checks and final exam | Moderate | Evening study on laptop, tablet, or phone; frequent switching between lectures; long reading sessions with diagrams | Persistent lecture rail, instant stage switch, compact 60px header, natural page scroll (no inner scroll traps), explicit Prev/Next lecture footer |
| **Reviewer / Exam Cram** | Jump directly to any lecture or the final exam for rapid revision | Power-User | Short focused sessions; wants zero gating friction | Free-explore mode ON by default on both tutors, header toggle to re-enable gates |
| **Instructor / TA** | Project or share a specific stage with students | Moderate | Desktop projector or mobile share | Deep-linkable stage panels (`#stage-N`), readable 16px base text, verified source library drawer |

Legibility floor: `html { font-size: 16px !important; }`; body text `15–16px`; labels/badges `>= 12px` (no `< 12px` rules); mobile tap targets `>= 44px`.

## 2. Brand Direction & Visual Art Direction

- **Mood:** Editorial dark study desk — deep navy slate canvas, warm amber accent, cool teal secondary, crisp mono data.
- **Palette (Dark default):** page `#0b1120`, surface `#111a2e`, elevated `#17233b`, border `#25344f`, text `#f1f5f9`, muted `#9fb0c9`, accent amber `#f59e0b`, secondary teal `#2dd4bf`, success `#22c55e`, warning `#fbbf24`, danger `#f43f5e`, code `#080e1a`.
- **Light mode:** page `#f6f7fb`, surface `#ffffff`, elevated `#eef2f8`, border `#d5dce8`, text `#0f172a`, muted `#475569`, accent `#b45309`, secondary `#0f766e`.
- **Imagery:** verified local SVG figures (`assets/stageN/*.svg`) rendered in framed cards; light-canvas figures sit on a light backing panel so they stay legible in dark mode.
- **Color budget:** 60% neutral surfaces / 30% secondary surfaces & borders / 10% brand accent + semantic states. No interactive accent color on non-interactive headings.

## 3. Semantic Tokens

- Surfaces: `--bg-primary`, `--bg-surface`, `--bg-elevated`, `--code-bg`, `--header-bg`.
- Text: `--text-primary`, `--text-muted`, `--on-accent`.
- Borders: `--border-subtle`.
- Brand: `--accent-primary`, `--accent-secondary` + `-soft`/`-border` variants.
- Status: `--success`, `--warning`, `--danger` + `-soft` variants.
- Layout: `--header-h: 60px`, `--rail-w: 268px`, `--radius-sm|md|lg`, `--ease-ui: cubic-bezier(0.2, 0, 0, 1)`.
- Theme persistence: `document.documentElement[data-theme="dark"|"light"]`, stored in each tutor's existing `localStorage` state key (`daa_curriculum_state_v1`, `daa_cs301_v1`).
- Both tutors link `../shared/tutor-shell.css` after their local stylesheet. Local stylesheets own stage-scoped classes only; shared owns shell, rail, header, pager, drawer, footer, and theme tokens.

## 4. Typography, i18n & BiDi

- Fonts: Arabic UI stack (`Tajawal/Cairo/Segoe UI/Tahoma`), mono stack for code/formulas.
- Logical CSS only (`margin-inline`, `padding-inline`, `border-inline-start`, `text-align: start`). Physical `left/right` allowed only inside `dir="ltr"` code/math blocks.
- Latin tokens, formulas, numbers, and IDs inside RTL copy wrapped in `.inline-ltr` / `.ltr-inline` (`unicode-bidi: isolate`).
- Language: Arabic first (`lang="ar" dir="rtl"`), UI labels 1–2 words on mobile bottom bar.

## 5. Responsive Rules & Native Mobile Shell

- **Desktop (`>= 1025px`):** Single-row `60px` sticky header (rail toggle, brand, compact progress, free-explore toggle, theme toggle, cross-tutor link, sources). Persistent `268px` vertical `.nav-rail` (`overflow-y: auto; overscroll-behavior: contain`) beside a centered `max-width: 1180px` stage viewport. Rail collapses (preference persisted).
- **Tablet/Mobile (`<= 1024px`):** Header single row with compact brand + icons; rail becomes a slide-over drawer (`position: fixed; inset-block: 0; height: 100dvh; z-index: 95`) from inline-start, RTL/LTR aware transform. Fixed bottom quick nav (`السابق` / `المراحل` / `التالي`) with safe-area padding; main content gets `padding-block-end` clearance.
- Zero `t=0` horizontal bleed: `html, body { overflow-x: clip }`, every grid/flex child `min-width: 0`, no `100vh` (use `100dvh`), no `translateX` entrance animations.

## 6. Motion (Tier B)

- Snappy transitions `120–180ms` with `cubic-bezier(0.2, 0, 0, 1)`; active press `scale(0.98)`; rail/drawer slide `220ms`.
- GPU-only properties (`transform`, `opacity`); no scroll-reveal `opacity: 0` traps; no global `scroll-behavior: smooth`; stage switches reset scroll instantly (`behavior: "auto"`).
- `@media (prefers-reduced-motion: reduce)` disables transitions/animations.

## 7. Components, 5 States & Resilience

- States: loading (stage placeholder), empty (placeholder card), error (img `onError` fallback), populated (stage content + pager), interactive (hover/active/focus-visible/disabled).
- Stage pager (`السابق` / `التالي`) at the bottom of every stage; disabled at bounds.
- Scroll helpers: thin top reading-progress bar; back-to-top button after `> 500px` scroll.
- Figures: `.figure-frame` (light backing, border, radius) + `.figure-caption`, `loading="lazy"`, explicit `onError` fallback replacing broken `<img>`.
- Source drawer: `overscroll-behavior: contain`, closes on Escape/backdrop, full-height mobile sheet.
- Data resilience: handles `-1` missing saved fields, null values (`—`), 1-item lists, long strings (`min-w-0`), 100+ row tables (natural page scroll with optional collapse where content is huge).

## 8. Open Decisions (Confirmed Defaults)

1. Unified dark-default shell with amber/teal palette + Light toggle on both tutors.
2. CS301 free-explore ON by default (all 14 lectures + exam accessible), toggle for gate mode.
3. Missing `tutor_cs301/stages/stage2.js` added with a self-contained CS301 Stage 2 (loops & insertion sort).
4. Nested `max-height` scroll traps removed in favor of natural page scroll.
