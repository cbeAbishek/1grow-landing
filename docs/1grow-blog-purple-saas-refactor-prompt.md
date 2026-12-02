# IMPLEMENTATION PROMPT — Refactor the `/blog` page to the 1Grow "Purple SaaS Blog" design

**Audience:** Claude Code / Antigravity / any autonomous coding agent working in the 1Grow Next.js repository.
**Target route:** `/blog` (the blog index). The article route `/blog/[slug]` is **Phase 6b** and only starts after the user approves the index (§11).
**Design reference:** the user's attached mock-up of the redesigned blog page (lavender/purple SaaS look). §3 translates it into exact, implementable rules. **Treat the mock-up as the target design; treat the current page as the functionality to preserve.**
**Working style:** analysis → plan → implement → verify. One step at a time. After each step run §10, including the **protected-route regression test**. If `/` or `/pricing` differ from baseline in any way, **stop and investigate before continuing.**

---

## 0. Hard rules (obey always)

### 0.1 Protected routes — absolute
`/` and `/pricing` must remain **visually and functionally identical** to their baseline (the state at the start of this task: HEAD **plus** any existing uncommitted changes). Do not modify, directly or indirectly: their page files, UI, content, animations, layout, responsive behaviour, styling, metadata/SEO, navigation behaviour, performance, or anything they depend on in a way that changes their appearance or behaviour.

### 0.2 Dependency classes
| Class | Definition | Rule |
|---|---|---|
| **P** | imported only by `/` or `/pricing` (and their route-level layout/loading/error files) | never touch |
| **S** | imported by a protected route **and** by `/blog` (root layout, **global header/floating nav**, footer, providers, fonts, `globals.css`, token files, motion providers, wave/section primitives, UI primitives, utilities) | **read-only**: import yes, edit no. An optional prop with a default **still counts as an edit**. If you believe an edit is unavoidable, **stop and ask the user** (file, exact change, proof it cannot affect `/` or `/pricing`). |
| **E** | imported only by `/blog` and `/blog/[slug]` | may be modified or replaced |
| **O** | imported by nothing | leave alone |

### 0.3 Preserve
Search, category filters, pagination (URLs and params), dynamic content/data fetching, slugs, SEO metadata, canonical URLs, JSON-LD (including BreadcrumbList/Blog/Article if present), navigation, CTA destinations, analytics, images and their `alt`, RSS/feed if any. **Do not rename, remove or change routes.** If something is already broken, **report it separately**; do not silently fix it. No new dependencies unless unavoidable and justified. No unrelated cleanup. No edits to `globals.css`, existing token values, Tailwind theme values or the root layout.

### 0.4 Git
Do **not** change branches (record the current one). Do **not** commit, push, deploy, stash, reset or overwrite unrelated working-tree changes. Leave everything uncommitted. Package manager: **pnpm**.

### 0.5 Stop conditions
Stop and report if: the protected guard reports a change; a protected-route screenshot or SSR fingerprint differs; the build fails; a Class S edit seems necessary; or a requirement would change routes, content or functionality.

---

## 1. Scope and what may change

**Included:** `/blog` — breadcrumb, hero, featured post, search and category filters, article grid, pagination, empty/loading states, page background and page-end wave.
**Excluded:** `/`, `/pricing`, every other route, the global header/nav and footer (Class S, read-only), blog data sources/CMS/API, infrastructure routes (sitemap, robots, API).
**Likely files (verify against the repo):** `app/blog/page.tsx`, `app/blog/**`, `components/blog/**`, `content/blog/**` or the blog data layer (**read-only**), any blog-only CSS.
**New files:** a blog-scoped component folder (for example `components/blog/` or `components/site/blog/`), blog-scoped styles, illustration components. If the earlier shared page-system exists (`PageShell`, `PageHeader`, `Breadcrumbs`, `SiteWave`, `EmptyState`, `Skeleton`), **reuse it**; if it does not exist, create what you need **inside the blog folder** (do not create site-wide shared components in this task).

---

## 2. Observations about the current page (verify each; do not assume)

**Current structure (from the screenshot):** floating pill nav → breadcrumb "Home › Blog" → H1 "Blog" + lead ("Industry insights, product updates, and best practices for training academies, rental businesses, and event companies.") → a search field "Search articles…" and four category pills with tag icons (Industry Insights, Product Updates, How-To Guides, Case Studies) → a large featured card (poster cover on the left; "Featured" chip; title; excerpt; "By Mohammed Jubair · 2025-07-05 · 5 min read"; "Read more →") → a three-column grid of article cards with poster covers → (pagination below).

**Preserve (functionality):** the search field and its behaviour; the four category filters and their behaviour (single/multi select, URL sync if any); pagination; the featured-post logic; every post link and slug; every data field currently displayed (title, excerpt, author, date, read time, category, cover).

**Report only (do not fix without approval):**
1. The **header logo on `/blog` looks cropped** (only a red fragment of the mark is visible beside "1Grow"). The header is Class S; verify, report the cause, and do not edit it.
2. The **featured post also appears as the first card in the grid** (duplicate). Report it; do not change data or ordering. Recommend an option (exclude the featured post from page 1 of the grid, keeping pagination counts consistent) for the user to approve.
3. **Category pills may be decorative** (the audit mentioned decorative filters). Determine from the code whether they filter anything; if not, keep their current behaviour (styled per §3), do not fake filtering, and report.
4. Dates are shown as ISO strings (`2025-07-05`); the reference shows "Jun 28, 2025". Change **display formatting only** (keep ISO in `<time datetime>`).

---

## 3. Reference design analysis — what the mock-up shows and how to achieve it

### 3.1 Overall theme and mood
A **bright, friendly lavender/purple SaaS blog**: a pale lilac page with soft organic purple shapes, large rounded white/frosted cards with soft purple shadows, a single strong purple accent for primary actions and active states, 3D "clay" illustrations (mascot, books, light bulb, UI window), and generous spacing. The blue "Join Wishlist" nav button stays as-is (shared component). The page should feel like the same product family as the landing page (Outfit + Inter, pill shapes, large radii, glossy illustrations) but with **purple as the blog's accent**.

### 3.2 Colour palette (blog-scoped, additive tokens; define on the blog root only, never on `:root`)
| Token (suggested `--bl-*`) | Light value | Use |
|---|---|---|
| `bg-top / bg-mid / bg-bottom` | `#f3edff / #efe7fd / #f8f5ff` | page background (vertical wash) |
| `shape-1 / shape-2` | `#e6dcfb / #dccffa` (≈ 60–70% opacity) | decorative organic shapes |
| `primary` | `#6d28d9` | primary buttons, "Blog" word in the H1, links, active states |
| `primary-600 / primary-800` | `#7c3aed / #5b21b6` | button gradient `linear-gradient(135deg,#7c3aed,#5b21b6)`, hover states |
| `lilac-50 / 100 / 200 / 300` | `#f7f3ff / #ede9fe / #ddd6fe / #c4b5fd` | chips, borders, soft fills, inactive dots |
| `ink / ink-2 / ink-3` | `#1b1630 / #4b4560 / #6b6480` | headings / body / meta |
| `surface` | `rgba(255,255,255,.82)` + 1px border `rgba(124,58,237,.14)` | cards, panels, pills (use an opaque `#fff` fallback where `backdrop-filter` is unsupported; do not use `backdrop-filter` on large moving layers) |
| `shadow-card` | `0 18px 40px -18px rgba(91,33,182,.28), 0 4px 10px -4px rgba(91,33,182,.10)` | card shadows; hover `0 26px 50px -20px rgba(91,33,182,.38)` |
| Category chips | How-To Guide `#6d28d9 on #ede9fe` · Product Update `#1d4ed8 on #dbeafe` · Industry Insight `#a21caf on #fae8ff` · Case Study `#0f766e on #ccfbf1` | colour per existing category label (map by the category string; unknown categories fall back to the purple chip) |
**Dark mode** (existing mechanism): background `#140f26 → #1a1330`, surface `rgba(255,255,255,.06)` with border `rgba(255,255,255,.10)`, shapes `#241a40`, primary `#a78bfa`, text near-white; all text ≥ 4.5:1.

### 3.3 Typography
Outfit (display) and Inter (body) from the existing font setup — add no fonts.
| Element | Spec |
|---|---|
| Eyebrow pill "BLOG" | 13px/700 uppercase, tracking .08em, `primary` text on `lilac-100`, padding 6×14px, pill |
| H1 | `clamp(2.75rem, 1.6rem + 3.6vw, 4.5rem)` (≈ 64–72px desktop), Outfit 700, line-height 1.05; "1Grow" in `ink`, **"Blog" in `primary`** with a hand-drawn purple squiggle underline (SVG, 4px, round caps) that draws in once |
| Lead | 18–19px/1.6, `ink-2`, max-width ≈ 520px (two lines on desktop) — existing copy |
| Section headings ("Explore by Category", "Latest Articles") | Outfit 700, 28–32px, `ink`, with a small purple squiggle under the first word(s) |
| Featured title | Outfit 700, `clamp(1.75rem, 1.2rem + 1.4vw, 2.25rem)`/1.15, max 3 lines |
| Card title | Outfit 700, 20–21px/1.25, max 2 lines |
| Body/excerpt | 16–17px/1.55, `ink-2`; excerpts clamp to 2 lines on cards, 2–3 on the featured panel (full text lives on the article page) |
| Meta | 13–14px/500, `ink-3` with 16px line icons |

### 3.4 Page background and decor
- Vertical wash `bg-top → bg-mid → bg-bottom` across the page, plus **static organic purple shapes** (inline SVG, flat fills, no blur): a large wave rising from the left edge behind the hero text, a big swoosh in the top-right behind the mascot, and soft shapes at the bottom corners (as in the mock-up). Shapes sit **behind** content (`z-index: 0`), never reduce text contrast below 4.5:1, and never cause horizontal overflow (`overflow: clip` on the page root is allowed as a safeguard; fix real overflow).
- A faint 24px dot grid at ≤ 4% opacity is optional.
- **Page ending:** a static 3-layer wave (same geometry family as the landing page's reference wave: three broad low-frequency S-curves, no animation) in lilac tones: L1 `#e9e0fc`, L2 `#dccffa`, **L3 = the footer's real top background** (read the token; read-only). Wave height `clamp(96px, 14vw, 260px)`, full-bleed, a direct child of the page wrapper, never cropped or overlapped by content.

### 3.5 Header / navigation
The floating pill nav and "Join Wishlist" button are **shared (Class S) and unchanged**. The mock-up shows the "Blog" item highlighted with a lilac pill; if the existing nav already supports an active state, do **not** alter it; otherwise report the difference and do nothing. The page's top padding must clear the floating nav (`calc(var(--nav-top) + var(--nav-h) + 24px)` or the project's equivalent).

### 3.6 Hero (two columns, ≥ 1024px)
- **Left (≈ 55%):** breadcrumb (existing "Home › Blog", 14px, `ink-3`, purple on hover; keep its JSON-LD if it exists) → eyebrow pill "BLOG" → H1 "1Grow **Blog**" (content change specified by the reference; keep `<title>`/metadata unchanged) → lead. Top-aligned; hero block height ≈ 300–340px at 1440px wide.
- **Right (≈ 45%): clay illustration scene** (inline layered SVG, "soft clay" style: rounded forms, two-tone gradients, a curved white highlight top-left, soft base shadow, no hard outlines, `drop-shadow(0 14px 18px rgba(60,20,120,.25))`), composed of:
  1. A **friendly robot/astronaut mascot** (≈ 260–300px tall) with a rounded helmet striped in the **1Grow logo colours** (red, yellow, blue, white), a dark visor with a smiling face (two curved eyes, a smile), red headphones, blue suit, white gloves, **holding an open orange book** that shows the 1Grow mark. If an official mascot or illustration asset already exists in the repo (`public/**`), use it; otherwise build the simplified SVG described here and report that a designer asset can replace it.
  2. A **floating UI window card** (white/lilac, three coloured window dots, grey text lines, a small image block) to the mascot's right, slightly tilted.
  3. A **stack of two books** (purple and orange) under the window card.
  4. A **glowing light bulb** (yellow, warm glow, short purple/orange ray strokes) at the top-right.
  5. 3–4 short **purple dash strokes** ("burst") near the mascot's left and 2–3 sparkles (purple/yellow).
  Art rules: no text/icon overlaps; art may overlap the featured panel's top edge by ≤ 24px, `pointer-events: none`, `aria-hidden="true"`; the art scales with `clamp()` and drops to a reduced set (mascot + book) below 1024px and is hidden below 640px if it would crowd the heading.

### 3.7 Featured post panel (carousel container)
- A **large rounded panel**: radius 36px, `surface` background, 1px lilac border, `shadow-card`; height ≈ 300–380px (`min-height: 320px`); internal padding 40px. A **purple curved backdrop shape** (flat gradient `#e5d9fb → #d6c6f8`, organic curve) fills the right ≈ 55% of the panel behind the cover.
- **Left content (≈ 45%):** pill "Featured" (existing chip, outlined purple, star icon, 13px/700) → title (3 lines max) → excerpt (2–3 lines, existing text) → **primary button "Read Article →"** (purple gradient pill, 52–56px high, white 17px/700, arrow icon, hover lift 2px + diagonal shine ≤ 600ms) → existing meta (author, formatted date, read time) in 13–14px muted below the button. Keep **one** link semantic: the title link and the button share the same `href` (use a stretched link, no nested anchors).
- **Right visual:** the post's **real cover image** (keep the poster; no distortion, no re-cropping that hides text) inside a rounded frame (radius 28px, white 6px border, soft shadow, slight −2° tilt that straightens on hover), overlapping the backdrop shape. Do **not** invent a laptop mock-up unless the cover itself is one.
- **Controls (reference: circular arrows and three dots):** render the prev/next arrows (44px white circles, purple chevron, shadow) and the pagination dots (active dot is an elongated purple pill, inactive `lilac-300`) **only if the data provides two or more featured posts**. If the existing page has exactly one featured post, render a single static panel with **no arrows or dots** and report that the carousel is data-ready. Never fabricate featured posts. When active: slide change = crossfade + 24px horizontal slide (500ms, `cubic-bezier(.2,1,.25,1)`), swipe on touch, arrow-key support, **no autoplay by default** (if enabled later: 6s, pause on hover/focus, off for reduced motion), `aria-roledescription="carousel"` with accessible slide labels.

### 3.8 "Explore by Category" row
- Heading "Explore by Category" (squiggle underline) on the left. On the right, where the mock-up has a "View All Categories →" link, place the **existing search field** (pill input, 48px high, search icon, placeholder "Search articles…", focus ring `primary` glow). **Do not add "View All Categories →"** unless a destination page already exists (otherwise it would be a dead link).
- **Category pill row** below: equal-width pills (flex with gap 14–16px, wrap/scroll on narrow screens), 52px high, radius 9999px, `surface` background, soft shadow, icon (22px, line style) + label (16px/600). Icons: All Articles → grid; Industry Insights → bar-chart; Product Updates → layers; How-To Guides → book-open; Case Studies → briefcase (use the existing icon library). The **active** pill is filled with the purple gradient, white text/icon, and lifts slightly; a single shared indicator slides between pills (`layoutId`, spring ≈ 350ms). The **"All Articles"** pill is added **only if** the existing filter logic can represent "no category selected" (it becomes the reset control); otherwise omit it and report. Preserve the existing filter semantics, URL/hash sync and analytics exactly.

### 3.9 "Latest Articles" grid
- Heading "Latest Articles" (squiggle underline). **Do not add "View All Articles →"** unless an existing destination exists.
- **Cards:** radius 28px, `surface`, 1px lilac border, `shadow-card`, padding 8px. Anatomy: **cover** (radius 20px, aspect ratio 16:10, `object-fit: cover; object-position: center top`, never distorted; confirm that the poster titles stay legible, otherwise use 4:3) → **category chip** (colour by category, 12px/700) → **title** (2 lines) → optional excerpt (2 lines, only if currently shown) → **meta row** with calendar icon + formatted date ("Jun 28, 2025") and clock icon + "6 min read". Keep every field currently shown; where the reference omits one (for example the author), keep it as a subtle 12px muted line so no information disappears. Date formatting: `Intl.DateTimeFormat('en-US', { month:'short', day:'numeric', year:'numeric', timeZone:'UTC' })` with `<time datetime="<ISO>">` (avoids hydration mismatches).
- **Layout (≥ 1024px):** a 12-column grid; **3 cards per row** with 24px gap (the 4th column of the mock-up's first row is the newsletter card, §3.10); subsequent rows use 3 columns; card heights equal within a row. Cards link to their existing article route via a single stretched link on the title.
- **Pagination:** preserve behaviour and URLs; restyle as pill buttons (44px, active purple gradient, hover lilac, disabled muted), centred under the grid.
- **Empty state (no results for a search/filter):** use the existing empty-state copy if one exists; otherwise a minimal "No articles match your search." with a small light-bulb illustration and a purple "Clear filters" action that resets the existing filters. **Loading state:** card skeletons matching the card geometry (shimmer disabled under reduced motion).

### 3.10 Newsletter card ("Stay in the Loop") — conditional
The mock-up has a purple gradient card in the grid with an envelope icon tile, heading, text, an email field and a circular send button. **Render it only if the app already has a newsletter/subscribe form or endpoint** (found in analysis). If it exists: reuse its handler/endpoint/validation unchanged and style it per the mock-up (gradient `linear-gradient(160deg,#ede9fe,#d9ccfa)`, radius 28px, 56px envelope tile in purple with a white envelope, 20px/700 heading, 14px text, pill input 52px high, 48px purple circular send button, success/error states). **If it does not exist, omit the card and report** — do not fabricate a form, an endpoint, or copy. In that case the grid is simply three columns.

### 3.11 Sizes and spacing (desktop, container `min(1240px, 100% − 2 × gutter)`, gutter 24–64px)
| Item | Value |
|---|---|
| Page top padding | clears the floating nav + 24px |
| Hero → featured panel gap | 24–32px |
| Featured panel → "Explore by Category" | 48px |
| Category heading → pills | 20px |
| Pills → "Latest Articles" | 48px |
| "Latest Articles" heading → grid | 20px |
| Grid gap | 24px |
| Grid → pagination | 48px; pagination → wave allowance ≈ 0.35 × wave height |
| Radii | panel 36px · card 28px · cover 20px · pill 9999px |

### 3.12 Effects and animation (all scroll-in, hover and loops respect `prefers-reduced-motion`; no pinned scrubbing on this page)
- **Hero entrance (CSS keyframes, immediate, no LCP penalty):** eyebrow fades up (500ms) → H1 words rise from a masked line (700ms, 70ms stagger, transform only; do not animate H1 opacity) → the "Blog" squiggle draws (700ms) → lead fades up → art pops in (mascot `scale .85→1`, `y 30→0`, spring; window card, books and bulb follow at 120ms steps).
- **Idle loops (art only; paused when off-screen):** mascot floats ±8px / ±2° (6s), UI window ±6px (5s, delayed), bulb glow pulses (opacity .6↔1, 3s) with rays flickering, sparkles twinkle (2.4–3.6s).
- **Pointer parallax (fine pointers, hero art only):** layers shift 6–16px opposite the pointer (spring-smoothed).
- **Sections:** headings, panel, pills and cards **fade-up on scroll** (`y 28→0`, 600ms, `cubic-bezier(.2,1,.25,1)`), cards staggered 70ms per column; once only; SSR content visible without JS.
- **Cards:** hover lift −6px, `shadow-card` hover value, cover image `scale(1.04)` (400ms, wrapper `overflow:hidden`), chip colour deepens, title colour → `primary`; press `scale(.985)`. **Featured panel:** hover tilts the cover frame to 0° and lifts the button 2px.
- **Pills:** hover lifts 2px and tints `lilac-100`; active pill indicator slides; **search focus** shows a purple glow ring (box-shadow ring, 3px `rgba(124,58,237,.25)`).
- **Filter/search change:** visible cards **fade-out (≤ 220ms, 30ms stagger) → swap → fade-in (≈ 450ms, 50ms stagger)**, keeping the grid's `min-height` during the swap; interruptible; logic unchanged.
- **Reduced motion:** reveals become opacity-only; no loops, parallax, tilt, shine or sparkles; hover limited to colour/shadow ≤ 150ms; carousel slide becomes an instant crossfade.

---

EOF
wc -l /mnt/user-data/outputs/1grow-blog-purple-saas-refactor-prompt.md## 4. Mapping: reference element → existing functionality (decision table)

| Reference element | Existing equivalent | Decision |
|---|---|---|
| "BLOG" pill | none | **Add** (decorative label) |
| H1 "1Grow Blog" | H1 "Blog" | **Change text** per reference; metadata/title untouched; report |
| Lead paragraph | identical copy | keep |
| Mascot/books/bulb/UI-window scene | none | **Add** (decorative, `aria-hidden`) |
| Featured panel with cover, "Featured" chip, excerpt, button | featured card | **Restyle**; button label "Read Article" (was "Read more"); report |
| Carousel arrows + dots | single featured post | **Only if ≥ 2 featured posts exist** |
| "Explore by Category" + pills with icons | four category pills (+ search) | **Restyle**; keep search; add "All Articles" only if the logic supports reset |
| "View All Categories →", "View All Articles →" | none | **Omit** (no destinations) |
| "Latest Articles" grid, 3 columns, meta with icons | article grid | **Restyle**; keep every displayed field |
| Newsletter card | none seen | **Conditional** (§3.10) |
| Pagination | existing | **Restyle**, behaviour unchanged |
| Page-end wave | none | **Add** (static, footer-matched) |
| Header, nav, logo, footer | shared | **Untouched** (report the cropped logo) |

---

## 5. PHASE A — Protection and baseline (do first; no refactoring)

1. Record `git branch --show-current`, `git rev-parse HEAD`, `git status --porcelain`, Node/pnpm versions in `docs/refactor/blog-00-baseline.md`. Note existing uncommitted changes (the baseline includes them).
2. If `docs/refactor/protected-manifest.json` and `scripts/refactor/protected-guard.mjs` already exist from an earlier route-refactor phase, **reuse them** and re-run the guard now. Otherwise create them (dependency-free Node scripts under `scripts/refactor/`): build the **transitive import graph** of `/` and `/pricing` (including layouts, dynamic imports, CSS imports, content files, hooks, providers, fonts, tokens), classify files P/S (§0.2), write `docs/refactor/protected-files.json`, and write a manifest of **SHA-1 content hashes** of every P and S file. The guard recomputes the hashes and **fails** if any changed, and fails if any new CSS imported by `/blog` contains unscoped global/element selectors.
3. Capture baselines for `/` and `/pricing` from the **production build** (`pnpm build && pnpm start`): screenshots at 1920 / 1440 / 1024 / 768 / 390 in light and dark with `reducedMotion:'reduce'` (full page) plus fixed-scroll frames of the pinned sections on `/`; **SSR fingerprints** (normalised `<title>`, all meta/link tags, canonical, OG/Twitter, JSON-LD text, ordered hrefs, visible text); the `next build` route table (size / First Load JS); the CSS/JS chunk lists for both routes; a functional checklist (nav links, Solutions dropdown, theme toggle, CTAs, accordions, pricing interactions, console errors).
4. Capture `/blog` baselines: screenshots at the same widths (light/dark), SSR fingerprint (metadata, JSON-LD, hrefs, text), the list of posts per page, the search/filter/pagination behaviour (URLs, params, results for a few queries), and the data fields shown on each card.
5. **Inbound link contract:** list every internal link on `/` and `/pricing` that targets `/blog` or `/blog/<slug>`; they must still work.
6. Locate and read the OpenCode route audit (search `docs/` and the repo root for `*audit*`); list the findings that concern `/blog` (pagination, decorative filters, metadata, `<a>` vs `Link`, responsive, SEO). If no audit is found, continue with your own analysis and say so.
**Completion criteria:** baseline docs written; guard passes on the untouched tree; no source file outside `docs/` and `scripts/refactor/` changed. Pause and print a short summary, then continue.

## 6. PHASE B — Plan (no code)
Append to `docs/refactor/blog-00-baseline.md`: the exact files to create/modify (resolved against the real repo; confirm none is Class P/S), the component breakdown (§7), how filters/search/pagination state flows today and how it will be preserved, the decision-table outcomes (§4), the date-format and label changes, the reuse of existing shared page-system components, and the test plan. Post a short summary and continue (stop and ask only for a true blocker).

---

## 7. PHASE C — Implementation

### 7.1 Component breakdown (blog-scoped; names adaptable; keep each component small)
`BlogPageShell` (background wash, decor shapes, nav clearance, page-end wave) · `BlogBreadcrumb` (or the existing breadcrumb) · `BlogHero` (+ `BlogHeroArt` with `Mascot`, `UiWindow`, `BookStack`, `Bulb`, `Sparkles`) · `FeaturedPanel` (+ optional `FeaturedCarousel`) · `BlogSearch` · `CategoryPills` (with the sliding indicator) · `PostCard` · `PostGrid` (handles the fade-out/fade-in swap, `min-height` hold) · `Pagination` · `NewsletterCard` (conditional) · `BlogEmptyState` · `BlogSkeleton`. Data fetching, filtering and pagination **logic stays where it is**; components receive the same props or thin adapters. Keep server components for static parts and client components only where interaction/animation requires.

### 7.2 Styling isolation
Use **CSS Modules** or one stylesheet scoped under a unique root (`.bl-root`/`[data-page="blog"]`). No bare element selectors, no `:root` token definitions, no edits to `globals.css`, existing tokens or Tailwind theme values. Define the `--bl-*` tokens (§3.2) on the blog root with a dark-mode override via the project's existing dark-mode selector. Verify that the CSS chunk list/hashes loaded by `/` and `/pricing` are unchanged, and that client-side navigation from `/blog` back to `/` leaves `/` identical (no style leak).

### 7.3 Implementation steps
1. `BlogPageShell` + tokens + background decor + page-end wave (static; verify the wave meets: three distinct layers across the full width, crest-to-trough ≥ 100px at 1440, no gaps, no overflow, front layer equals the footer's top background).
2. Hero (text, squiggle, eyebrow, breadcrumb) → then the illustration scene → then the entrance animation.
3. Featured panel (static single-post version first), then carousel controls only if the data supports ≥ 2 featured posts.
4. Search + category pills (preserve logic; add the sliding indicator and the fade-swap).
5. Post card + grid + pagination + empty/loading states.
6. Newsletter card (only if an existing form/endpoint exists).
7. Animations, hover states, reduced-motion handling, a11y polish.
After each step: screenshots (1440 and 390) and the protected-route regression.

---

## 8. Responsive behaviour
| Width | Layout |
|---|---|
| ≥ 1280 | As specified: two-column hero, featured panel with right visual, category pills in one row (5 or 4 equal), 3-column grid (+ newsletter card if present) |
| 1024–1279 | Same structure; hero art scaled to ≈ 85%; card padding 6px |
| 768–1023 | Hero single column with a smaller art scene (mascot + book + bulb) below the text; featured panel stacked (visual above or below the text, cover frame 100% width up to 420px); pills in a horizontally scrollable row (snap, no scrollbar, edge fade); 2-column grid |
| < 768 | Single-column everything; hero art reduced to mascot + book (or hidden < 400px if it crowds the H1); H1 ≥ 44px; search full width above the pills; pills scroll horizontally; 1-column grid; pagination buttons 44px |
No horizontal page scroll at 320–1920px; no clipped text; touch targets ≥ 44px; hover effects only under `@media (hover:hover) and (pointer:fine)`.

## 9. Accessibility, SEO and performance
- One `h1` ("1Grow Blog"), `h2` for the section headings, `h3` for card titles; landmarks (`main`, `nav` for breadcrumb/pagination, `search` role for the search field); visible focus rings (purple, 3px, offset 2px); contrast ≥ 4.5:1 in light and dark; decorative SVG/illustrations `aria-hidden`; carousel (if rendered) has accessible names, pause, keyboard support.
- Keep `<title>`, meta description, canonical, Open Graph/Twitter, JSON-LD, `rel` links **byte-identical** to baseline; images keep `alt`, sizes and `next/image` usage (use correct `sizes`, `priority` only for the featured cover); no layout shift (reserve image aspect ratios).
- Performance: illustrations are inline SVG (≤ ~120 nodes each, lazy-loaded where below the fold); no `backdrop-filter` on large moving layers; no new dependencies; LCP element is the H1 or the featured cover (not blocked by animation); Lighthouse mobile not worse than baseline by more than 3 points.

## 10. Verification (after every step and at the end)
1. `git diff --check`; `pnpm lint` (if present); `pnpm exec tsc --noEmit` (if TypeScript); `pnpm build`.
2. **Protected guard:** `node scripts/refactor/protected-guard.mjs` → must pass (zero changed Class P/S files, no unscoped global CSS).
3. **Protected-route regression (mandatory):** rebuild and serve production; compare `/` and `/pricing` with baseline: screenshots at 1920/1440/1024/768/390 in light and dark (`reducedMotion:'reduce'`) → **pixel-identical**; pinned-section frames on `/` identical; SSR fingerprints identical; route table and CSS/JS chunk lists identical (or explained and then verified visually); functional checklist unchanged; client-side navigation `/blog → /` and `/blog → /pricing` renders both identically. **Any difference → stop, investigate, fix, re-run.**
4. **Blog functionality:** search (several queries, empty result, clearing), each category filter (and combined with search if supported), URL/hash sync as before, pagination across all pages and invalid page numbers (same behaviour as baseline), featured link and every card link to the correct `/blog/<slug>`, internal links via `next/link`, the inbound-link contract, no broken links.
5. **Content integrity:** the list of posts per page, titles, excerpts, authors, ISO dates (`<time datetime>`), read times and categories equal baseline; metadata/JSON-LD/SSR fingerprint of `/blog` equal baseline except the intended visible changes (H1 text, labels, date format), which are listed.
6. **Visual checks against §3:** side-by-side checklist ✅/❌ for palette, typography, background shapes, hero scene, featured panel, category row, grid cards, newsletter card (or its documented omission), wave ending, spacing table; fix every ❌.
7. **Overlap/overflow script:** `scrollWidth === innerWidth` at 1920/1440/1024/768/390; no art bounding box intersects the H1, lead, buttons or card text; no clipped text.
8. **Animations and reduced motion:** hero entrance, loops, parallax, reveals, filter swap and hover states work; with reduced motion everything is static and fully visible; console clean (no errors, warnings or hydration mismatches).
9. **A11y:** keyboard-only pass (search → pills → featured button → cards → pagination), screen-reader names, focus order, contrast report.

## 11. Phase 6b — `/blog/[slug]` (only after the user approves the index)
Apply the same theme to the article page with a **reading-first** layout: lilac page background and decor (lighter), breadcrumb, category chip, H1, meta row (author, formatted date, read time), the cover image in a rounded frame, a `reading` column (≈ 720px, 18–20px/1.7, styled headings/lists/blockquotes/code/images with captions), an optional table of contents **generated from existing headings** (sticky ≥ 1024px), the existing share/related elements only if they already exist, a closing CTA using existing destinations, and the page-end wave. Preserve slugs, `generateStaticParams`, invalid-slug behaviour, metadata and Article JSON-LD exactly. Verify every slug renders, long-form content (headings, lists, code, tables, images) at 390px, fingerprints equal to baseline, and the full §10 suite.

## 12. Git and build safety (mandatory)
```
git branch --show-current          # unchanged from baseline
git status
git diff --check                   # no whitespace errors
pnpm lint                          # if the script exists
pnpm exec tsc --noEmit             # if TypeScript is used
pnpm build                         # must succeed
```
Fix every failure first. **Do not** commit, push, deploy, stash, reset or change branches. Leave all changes uncommitted. Do not modify `.env*`, lockfiles (unless a dependency was unavoidable and justified) or CI config.

## 13. Final report (print at the end)
1. Files created/modified/deleted, with a one-line justification each; confirmation that **no Class P or Class S file changed** and that `/` and `/pricing` are identical to baseline (guard output and comparison results attached).
2. A table of every reference element (§3.6–§3.10) with ✅/❌ and the screenshot proving it, plus the elements deliberately omitted or made conditional (carousel controls, "All Articles", newsletter card, "View all" links) and why.
3. Functionality preserved: search, filters, pagination, links, metadata/JSON-LD equality.
4. Report-only findings: the cropped header logo, the duplicated featured post, decorative filters (if confirmed), any other bug found, with locations.
5. Copy changes made (H1 "1Grow Blog", "Read Article", section headings, date format) and any new microcopy.
6. Outputs of the §12 commands, assumptions and deviations.

**Reminder: `/` and `/pricing` are completely off-limits. The blog gets the purple SaaS design through isolated, scoped, additive files only.**
