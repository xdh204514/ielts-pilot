# English Pilot — Design System Master (`MASTER.md`)

> **Authority & Override Logic:** When building or refactoring any UI surface, check `design-system/english-pilot/pages/<page>.md` first. If a page override exists, its rules take precedence; otherwise strictly follow this `MASTER.md` alongside `AGENTS.md` and `docs/DEVELOPMENT_GUARDRAILS.md`.

- **Project:** English Pilot（领航英语）
- **Aesthetic North Star:** **Editorial Studio（智识书卷 × 现代精密工具）** — *Readwise Reader × Apple Books × Notion*
- **Design Dials (`ui-ux-pro-max`):** Variance `4/10` (Calm Editorial) · Motion `5/10` (V10.1 Physical Fluid Focus: spring-driven, interruptible, never decorative) · Density `5/10` (Spacious Reading, Crisp Chrome)
- **Guardrail Compliance:** 100% Offline-First (zero external Google Fonts CDN calls; local SIL OFL 1.1 `Crimson Pro` Latin WOFF2), Symmetric 5-Slot Primary Nav locked, Zero Upfront Spoilers, `app-v8 <= 250KB` raw / chunk `<= 200KB` raw.

---

## 1. Executive Audit (`ui-ux-pro-max` Diagnosis of `v9.3.0`)

| Priority & Category | `v9.3.0` Cheapness Root Cause | `Editorial Studio` Cure |
| :--- | :--- | :--- |
| **P4 · Style & Iconography** | 60+ deep files (`drills/*`, `PracticalWorkplaceBench`, `GlobalWordLookupLayer`, `theme.ts`) mix functional Emojis (`🔥 ✨ 💡 📜 🔊 ☀️`) with Lucide; 70+ files hardcode legacy `border-slate-200`. | **Zero Functional Emojis.** 100% `lucide-react` at uniform `1.75px` stroke (`aria-hidden="true"` beside text). Unify all surfaces onto `--surface-*` tokens. |
| **P6 · Color Restraint** | "Pastel Pill Soup": 40+ files combine `amber / emerald / indigo / blue / rose` pastel chips and `rounded-full` pills on the same screen; default `#2563EB` + cold `#F6F8FB` slate looks like generic AI SaaS. | **90% Paper/Obsidian Neutrals + 1 Signature Ink (`#1E3A5F` Oxford Deep Ink).** Constant header indicators (streak, synced, counts) become quiet neutral chips; semantic hues appear ONLY on answer feedback, alerts, and the subtle AI badge. |
| **P6 · Knowledge Coding** | `SEMANTIC_TOKENS` dyes entire card backgrounds and borders (`bg-emerald-50/60`, `border-amber-500/35`), turning multi-card views into a rainbow palette. | **6px Semantic Dot Law.** Cards remain pure `--surface-card`; the 4 knowledge categories render as a crisp `6px` color dot + neutral `--ink-secondary` label. |
| **P6 · Typography & Copy** | Deep drills (`McqDrill.tsx`) wrap questions & options in `12px (text-xs)`; `font-bold / font-extrabold` is overused on tabs/chips; 50+ files cram `10px–11px` parenthetical instruction-manual subtitles. | **15px–16px Reading & Drill Scale (`1.65–1.75` line-height)** + self-hosted `Crimson Pro` (`47KB` WOFF2) for English passages, headwords & examples. UI controls drop to `font-medium (500)`. Delete verbose parenthetical subtitles. |
| **P2 & P5 · Geometry & Touch** | "Box-in-Box-in-Box": 4 nested bordered boxes per MCQ question, options `<38px` tall, mixed `rounded-3xl/2xl/xl/lg/full`. Mobile bottom nav lacks iOS safe-area padding. | **Single-Layer Container Law** (one card border max; whitespace & `1px` hairlines inside), **`16px / 10px / 6px` Concentric Radii**, `>=44px` touch targets with `A/B/C/D` keycaps, and `pb-[env(safe-area-inset-bottom)]`. |

---

## 2. Color & Surface Tokens (Light & Dark Parity)

All foreground/background text pairs satisfy **WCAG AA `>= 4.5:1`** (primary/secondary satisfy **AAA `>= 6.8:1`**) in both themes.

| Semantic Token | Light Mode (Warm Alabaster) | Dark Mode (Warm Obsidian) | Role & Usage Discipline |
| :--- | :--- | :--- | :--- |
| `--surface-canvas` | `#F8F7F4` | `#111214` | App background; warm eye-friendly stone paper / obsidian |
| `--surface-card` | `#FFFFFF` | `#18191C` | Primary single-layer card container |
| `--surface-inset` | `#F1F0EC` | `#222429` | Recessed wells, segmented controls, code/phonetic chips |
| `--surface-popover` | `#FFFFFF` | `#1E2025` | Floating word-lookup card, menus, drawers |
| `--ink-primary` | `#18181B` (`16.4:1`) | `#F4F4F5` (`15.1:1`) | Titles, English passages, active body copy |
| `--ink-secondary` | `#52525B` (`7.1:1`) | `#A1A1AA` (`6.8:1`) | Supporting descriptions, inactive nav items, option text |
| `--ink-muted` | `#71717A` (`4.6:1`) | `#8E8E98` (`4.7:1`) | Metadata, timestamps, keycaps, subtle captions (`>=12px`) |
| `--brand-primary` | `#1E3A5F` (`11.2:1`) | `#2B4F81` (fill) / `#93B4F8` (text) | **Oxford Deep Ink** — sole primary CTA fill & active state accent |
| `--brand-primary-hover` | `#162C49` | `#355E96` | Primary CTA hover state |
| `--brand-subtle` | `rgba(30, 58, 95, 0.08)` | `rgba(147, 180, 248, 0.12)` | Active nav pill wash, selected option wash |
| `--border-hairline` | `rgba(24, 24, 27, 0.08)` | `rgba(244, 244, 245, 0.08)` | Card boundaries & internal hairline dividers |
| `--border-strong` | `rgba(24, 24, 27, 0.16)` | `rgba(244, 244, 245, 0.16)` | Popovers, focused input borders, hover card borders |
| `--status-success` | `#15803D` | `#4ADE80` | Solved / Mastered feedback ONLY (never for static "Synced" pills) |
| `--status-danger` | `#B91C1C` | `#F87171` | Incorrect answer / destructive warning ONLY |
| `--status-warning` | `#B45309` | `#FBBF24` | Retry state / expired auth indicator dot ONLY |
| `--ai-accent` | `#4338CA` | `#A5B4FC` | Quiet scholarly indigo reserved strictly for `<AiEngineBadge />` |

---

## 3. Offline Dual-Font Typography System

### 3.1 Font Stacks (100% Local / Offline)
- **Editorial English Serif (`--font-editorial-serif` / `.font-academic-serif`):**
  `"Crimson Pro", Charter, "Iowan Old Style", "Palatino Linotype", Georgia, serif`
  - Backed by local SIL OFL 1.1 `/fonts/crimson-pro-latin.woff2` (`47.0 KB`, variable `400..700`) & `/fonts/crimson-pro-latin-italic.woff2` (`18.6 KB`), `font-display: swap`.
  - **Where to apply:** English reading articles, passage questions, FSRS flashcard headwords & example sentences, `GlobalWordLookupLayer` headwords & definitions.
  - **Where NOT to apply:** Navigation chrome, settings forms, Chinese instructional headers, buttons, numeric counters.
- **UI & Chinese Sans (`--font-ui-sans`):**
  `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`

### 3.2 Modular Type & Weight Scale

| Role | Size / Line-Height | Weight | Font Family | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Flashcard / Lookup Headword** | `28px–34px / 1.2` | `600 (semibold)` | Editorial Serif | Crisp dictionary-grade presence |
| **Page Title (`h1`)** | `20px–24px / 1.3` | `650–700 (bold)` | UI Sans | Max one bold anchor per view |
| **Section Heading (`h2`)** | `15px–16px / 1.4` | `600 (semibold)` | UI Sans | No verbose parenthetical remarks beside `h2` |
| **English Passage / Stem** | `16px–17px / 1.72` | `400 (regular)` | Editorial Serif | Optimal measure `62ch–70ch` |
| **Drill Option / Body Copy** | `15px / 1.6` | `400–500` | UI Sans / Serif | Min touch row `44px`; never `12px` |
| **UI Controls / Nav / Buttons** | `13px–14px / 1.4` | `500 (medium)` | UI Sans | Ban `font-extrabold` on buttons/tabs |
| **Metadata / Tag / Keycap** | `12px / 1.35` | `500 (medium)` | UI Sans (`tabular-nums`) | Hard floor `12px`; ban `9px/10px` prose |

---

## 4. Geometry, Adaptive Layout, De-Boxing & Component Rules

0. **Viewport-Fit Adaptive Layout Law (Single-Flow Monograph vs. Split Desk):**
   - **Fits Within One Screen (`<= ~180` words or single-turn prompt + options visible together without vertical ping-pong scrolling — e.g. `FlowRunnerView`, `FsrsReviewStage`, `SentenceBuilderView`, short `drills/*`, short immersion cards):** Always use **Centered Single-Flow Monograph (`max-w-3xl`)**. Never split short content into awkward half-empty dual columns.
   - **Exceeds One Screen (multi-paragraph long passages `> ~180` words paired with multi-question sets where single-column forces up-and-down scrolling — e.g. `PassageExamPlayer`, `ParagraphMatchingPlayer`, `BankedClozePlayer`, long `ReadingView` passages):** On desktop (`lg: >= 1024px`), automatically engage **7:5 Left-Passage / Right-Questions Split Monograph Desk** with independent pane scrolling (`lg:grid-cols-12`, mobile `< 1024px` collapses cleanly to single-flow); retain 100% Editorial Studio warm paper/obsidian tokens and de-boxed option rows across both panes.
1. **Single-Layer Container Law:**
   - A visual module gets **one** `.surface-card` (`16px` radius, `1px solid var(--border-hairline)`, subtle `--shadow-card`).
   - Inside a card, sub-questions, stats, and explanations use open canvas space or `border-t border-[var(--border-hairline)]` / `border-l-2` callout rules — **never** nested bordered gray boxes inside bordered white boxes.
2. **3-Tier Concentric Radius Scale:**
   - **Outer Card / Modal / Popover:** `16px` (`rounded-2xl`)
   - **Buttons / Inputs / MCQ Option Rows / Nav Items:** `10px` (`rounded-[10px]`)
   - **Tags / Category Chips / Keycaps (`A` `B` `C` `D`):** `6px` (`rounded-md`) — retire bloated `rounded-full` pills except on pure numeric notification counters (`dueCount`) and `6px` status dots.
3. **`SEMANTIC_TOKENS` 6px Dot Specification:**
   - `core_word`: `bg-[#1E3A5F] dark:bg-[#93B4F8]` dot + neutral text
   - `collocation`: `bg-[#0F766E] dark:bg-[#2DD4BF]` dot + neutral text
   - `sentence_pattern`: `bg-[#B45309] dark:bg-[#FBBF24]` dot + neutral text
   - `syntax_breakdown`: `bg-[#4338CA] dark:bg-[#A5B4FC]` dot + neutral text
   - Container chip: `inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[var(--surface-inset)] text-xs font-medium text-[var(--ink-secondary)]`.
4. **Tactile Feedback & Motion:**
   - Interactive controls transition `background-color, border-color, color, opacity, transform` over `160ms cubic-bezier(0.2, 0, 0, 1)`.
   - Buttons & option rows use `active:scale-[0.99]` without shifting layout bounds; honor `@media (prefers-reduced-motion: reduce)`.
   - Keyboard focus uses `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] focus-visible:ring-offset-2`.
5. **V10.1 Fluid Focus Motion System (`springPhysics.ts` + `FluidMotion.tsx`, zero third-party motion libraries):**
   - **Spring tokens (the only allowed constants):** `shell 420/38` (container height & sidebar collapse, ζ ≈ 0.97) · `glider 460/38` (`OpticalClipTabs` clip & `SpringUnderlineTabs` cursor) · `spatial 390/34` (popovers, card morphs) · `tactileDeck 350/26` (FSRS / concept card deck). 240Hz fixed sub-steps, `dt` clamped at `64ms`, retargeting keeps velocity, the rAF loop stops at rest.
   - **Easing token:** `cubic-bezier(0.22, 1, 0.36, 1)` for every WAAPI / CSS transition (ghost exit `190ms`, live enter `260ms`, collapse `230ms`, menus `150ms`); never `ease-in` on entrances.
   - **Primitives:** `<LiquidMorphBox stageKey direction>` (height spring + same-frame 22px / 4px-blur cross-slide) · `<OpticalClipTabs variant="elevated-card | solid-brand | subtle-pill">` (level-1 segmented rail, pixel-synced clip mirror) · `<SpringUnderlineTabs>` (level-2, borderless 2px ink cursor) · `<HydraulicCollapse open itemKey>` + native `details::details-content` interpolation (`.details-popover` opts out) · `useDelayedPresence(open, ms)`.
   - **Press feedback:** buttons `scale(0.975)`, large option rows / catalog items `.press-soft` `scale(0.992)` at pointer-down (`130ms`).
   - **Header depth cap:** at most 2 stacked chrome rows above content (rail + underline); never a full-width status banner duplicating the global track pill.
6. **V10.1 Focus Typography Scale (`1.25x+`):** unit title `22–26px / 1.3 bold` · slice focus title `19–21px semibold` · explanation body `15.5–16px / 1.78` · English core sentences & stems `17.5–19.5px Crimson Pro` · no container-level `text-xs` inheritance; grammar annotations move to a legend row beneath English sentences (no boxed `<sup>` inside sentences).
7. **Mastery Course Workspace (`MasteryCourseWorkspaceShell`):** desktop `256px (md) / 272px (lg)` collapsible left outline (`.surface-card` #1) + right reading desk (`MasteryUnitPlayer`, `.surface-card` #2, siblings only); two-line unit titles (`13.5px line-clamp-2` + `title`), `k/4` stage marks, optional tier headings and `sidebarFooter`; mobile `< md` collapses to a single current-unit strip toggling the same list (one DOM tree, never unmounted).

---

## 5. Canonical Pre-Delivery Checklist (`ui-ux-pro-max`)

- [ ] **Zero functional emojis** in navigation, headers, drill buttons, explanations, or settings (`lucide-react` `stroke-[1.75]` only).
- [ ] **Monochrome-first discipline**: header streak/sync/track chips use neutral `--surface-inset`; only 1 primary CTA uses Oxford Ink `#1E3A5F`.
- [ ] **De-boxed single-layer cards**: zero 3–4 layer nested bordered boxes; tags use `6px` radius (`rounded-md`), cards `16px`, controls `10px`.
- [ ] **Typography & readability**: English reading/drills/cards at `15px–16px+` with local `Crimson Pro` serif where appropriate; zero `<12px` body/label copy; `font-medium` replaces indiscriminate `font-bold`.
- [ ] **Accessibility & mobile**: `>=4.5:1` contrast verified in both Warm Alabaster light & Warm Obsidian dark modes; `>=44px` touch targets; `focus-visible` rings; iOS `safe-area-inset-bottom` on fixed mobile nav; all `truncate`/`line-clamp-*` elements retain `title` or `<Tooltip>`.
- [ ] **Repository CI gates**: zero bare `React.lazy()`, zero spoilers (`data-no-context-ai` / hidden-by-default hints), bundle within `250KB` entry / `200KB` chunk caps, all Vitest & Python lint suites green.
- [ ] **V10.1 fluid focus**: motion only via `SPRING_PRESETS` + `FluidMotion` primitives; mirrors/ghosts `aria-hidden` with zero `data-*`; multi-unit courses on `MasteryCourseWorkspaceShell` (zero top 3-col pill walls); `v101FluidFocusContract.test.ts` green.
