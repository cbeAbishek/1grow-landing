# `/blog` Refactor — Phase A (Baseline) & Phase B (Plan)

## 1. Environment & Git Baseline
- **Branch:** `feature/landing-page-refactoring`
- **HEAD:** `e171c7fa5b478fd080bde472a0574bd00b5b3371`
- **Node:** `v24.21.0`
- **pnpm:** `12.18.0`
- **Working tree at start:**
  - `M next-env.d.ts`
  - `?? docs/1grow-blog-purple-saas-refactor-prompt.md`

## 2. Protection & Guard Setup
- **Manifest:** `docs/refactor/blog-protected-manifest.json` (91 Class P and Class S files hashed with SHA-1 from the current HEAD + uncommitted baseline).
- **Guard script:** `scripts/refactor/protected-guard.mjs`
  - Recomputes SHA-1 hashes for all 91 Class P/S files and fails on any modification or deletion.
  - Scans all non-module CSS files under `app/blog/` and `components/blog/` to forbid `:root` definitions or unscoped element/global selectors.
- **Initial guard run:** `PROTECTED GUARD PASSED: 91 Class P/S files intact, 0 unscoped blog CSS selectors.`

## 3. Production Baseline Captures (`pnpm build && next start -p 5055`)
Captured into `docs/refactor/blog-baseline/`:
- **SSR Fingerprints (`fingerprints/{home,pricing,blog}.json`):**
  - `/` — status 200, 5 CSS chunks, 14 JS chunks, 2 JSON-LD blocks, `textLen=17809`
  - `/pricing` — status 200, 4 CSS chunks, 13 JS chunks, 2 JSON-LD blocks, `textLen=2362`
  - `/blog` — status 200, 4 CSS chunks, 12 JS chunks, 2 JSON-LD blocks, `textLen=3681`
- **Screenshots (`screens/{home,pricing,blog}_{1920,1440,1024,768,390}_{light,dark}.png`):** 30 full-page screenshots captured with `prefers-reduced-motion: reduce`.
- **Overflow check:** `scrollWidth === innerWidth` across all 30 viewport/theme combinations.
- **Blog baseline state (`runtime-checks.json`):**
  - H1: `Blog`
  - Breadcrumb: `Home`, `Blog`
  - Search placeholder: `Search articles...` (client-side autocomplete dropdown linking to `/blog/<slug>`; typing `ERP` returns 3 matches)
  - Posts rendered: 9 cards on page 1 (out of 13 total in `data/blog/posts.json`), plus 1 featured card (`save-10-hours-weekly-single-erp`).
  - Card fields: cover image (`featuredImage`), category pill (`category`), title (`title`), 2-line excerpt (`description`), author (`author.name`), reading time (`readingTime`), "Read more" link. Featured card also shows `publishedAt` (`2025-07-05`).

## 4. Inbound Link Contract (`docs/refactor/inbound-links.md`)
Protected routes (`/` and `/pricing`) link to:
- `/blog`
- `/blog/multi-branch-rental-business-management`
- `/blog/replacing-spreadsheets-with-saas-erp`
- `/blog/save-10-hours-weekly-single-erp`

All 4 destinations remain untouched and valid.

## 5. Audit & Report-Only Findings
No `*audit*` file was found in `docs/` or the repository root; direct code inspection of `app/blog/page.tsx`, `components/content/*`, and `lib/content/index.ts` confirms:
1. **Header logo cropping (§2.1):** `SiteHeader` (Class S, read-only) renders `<Logo />` (`components/logo-mark.tsx` + `app/logo-animation.css`). Under `prefers-reduced-motion: reduce`, all 3 SVG paths render completely; during normal motion, `logo-animation.css` animates `clip-path: inset(100% 0 0 0)` to `inset(0)` staggered red -> blue -> yellow, which can appear partially drawn mid-sequence. Not modified.
2. **Duplicate featured post (§2.2):** `app/blog/page.tsx` renders `paginatedPosts[0]` in the Featured banner and then maps over all `paginatedPosts` including index `0` in the 3-column grid. Preserved without changing data or ordering; recommend excluding the featured post from page 1 of the grid (keeping pagination counts consistent) upon user approval.
3. **Decorative category pills (§2.3):** `categories.map(...)` in `app/blog/page.tsx` renders static `<span>` pills with no click handler, no state, and `searchParams` is unused. Preserved without fabricating filtering; "All Articles" reset pill is omitted per §3.8 since no filter state exists.
4. **Pagination:** `app/blog/page.tsx` hardcodes `const page = 1` and computes `totalPages = Math.ceil(13 / 9) = 2`, but renders no pagination UI. Preserved without adding dead `?page=2` links.
5. **Newsletter card (§3.10):** `app/api/` has no newsletter/subscribe endpoint. `components/content/newsletter-cta.tsx` is a static "Stay updated" banner linking to `/wishlist` ("Join Wishlist"), not an email subscription form. Per §3.10, the mock-up's email-form `NewsletterCard` in column 4 is omitted (keeping a clean 3-column grid), while preserving the existing `NewsletterCta` destination (`/wishlist`) restyled to match the purple theme.
6. **Header active state (§3.5):** `SiteHeader` (Class S) does not highlight the active "Blog" link; left untouched.
7. **Date formatting (§2.4):** Featured post currently renders raw ISO string `2025-07-05`. Display formatted via `Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })` inside `<time dateTime={post.publishedAt}>`.

---

## 6. Phase B — Implementation Plan

### Files to Create (all Class E / blog-scoped under `components/blog/` and `app/blog/`)
1. `app/blog/blog.css` — Scoped under `.bl-root` (no `:root`, no bare element selectors). Defines `--bl-*` light & dark tokens, vertical wash, 24px faint dot grid, hero entrance keyframes, idle art loops, squiggle draw-in, shine sweep, and `prefers-reduced-motion: reduce` overrides.
2. `components/blog/BlogPageShell.tsx` — Root `.bl-root` wrapper with organic purple SVG background shapes (`z-0`), nav clearance (`pt-[calc(var(--nav-top,16px)+var(--nav-h,64px)+24px)]`), `overflow-x-clip`, and `BlogEndWave` at the bottom.
3. `components/blog/BlogEndWave.tsx` — Static 3-layer S-curve wave matching `ReferenceWave` geometry (`PATH_BACK`, `PATH_MID`, `PATH_FRONT`) with lilac L1 `#e9e0fc`, L2 `#dccffa`, and L3 `var(--footer-bg, #ffd3c4)` (dark: `#1d1536`, `#241a40`, `var(--footer-bg, #221618)`).
4. `components/blog/BlogBreadcrumb.tsx` — Styled "Home › Blog" breadcrumb (`nav[aria-label="Breadcrumb"]`) with purple hover.
5. `components/blog/BlogHero.tsx` & `components/blog/BlogHeroArt.tsx` — Two-column hero (`55% / 45%` on `>= 1024px`): "BLOG" eyebrow pill, `<h1>1Grow <span>Blog</span></h1>` with animated SVG squiggle underline, existing lead paragraph, and layered clay SVG scene (`Mascot` with 1Grow-colored helmet stripes & orange book, `UiWindow`, `BookStack`, `Bulb`, `Sparkles`) with subtle fine-pointer parallax and responsive collapse.
6. `components/blog/FeaturedPanel.tsx` — Rounded 36px frosted surface panel with organic purple curved backdrop on the right, "Featured" chip, title (stretched link), 2–3 line excerpt, "Read Article →" gradient CTA button, formatted `<time>` meta row, and tilted cover frame (`object-cover`). Single static panel (no carousel arrows/dots since `posts.json` has 1 featured post).
7. `components/blog/BlogCategorySection.tsx` — "Explore by Category" heading with purple squiggle underline, existing `ContentSearch` restyled as a 48px pill input (preserving autocomplete dropdown behaviour and placeholder `"Search articles..."`), and the 4 equal-width category pills with Lucide icons (`BarChart3`, `Layers`, `BookOpen`, `Briefcase`) styled per §3.8.
8. `components/blog/PostCard.tsx` & `components/blog/PostGrid.tsx` — "Latest Articles" heading with purple squiggle underline, 3-column grid (`24px` gap), 28px-radius frosted cards with `4:3` (`aspect-[4/3]`) `object-cover object-top` covers so poster titles stay legible, category-specific colour chips, 2-line title (stretched link) & excerpt, author + formatted `<time>` + reading time + "Read more" cue, plus scroll-in reveal.
9. `components/blog/BlogNewsletterBanner.tsx` — Restyled `NewsletterCta` ("Stay updated" + "Join Wishlist" `/wishlist` link) in the purple SaaS aesthetic.
10. `components/blog/BlogEmptyState.tsx` — Minimal empty state with small light-bulb SVG if `paginatedPosts.length === 0`.

### Files to Modify (Class E only)
- `app/blog/page.tsx` — Compose the new blog-scoped components while keeping `metadata`, `schemas` (JSON-LD), `getAllBlogPosts()`, `getAllBlogCategories()`, `SiteHeader`, and `SiteFooter` intact.

### Decision-Table Summary
- **H1:** `"Blog"` -> `"1Grow Blog"` (metadata `<title>` unchanged).
- **Featured CTA:** `"Read more"` -> `"Read Article"`.
- **Date display:** `2025-07-05` -> `Jul 5, 2025` with `<time dateTime="2025-07-05">`.
- **Omitted/Conditional:** Carousel arrows/dots (only 1 featured post), "All Articles" pill (no filter state), "View All Categories/Articles →" (no destinations), column-4 email `NewsletterCard` (no subscribe endpoint).

### Verification Plan
After implementation:
1. Run `node scripts/refactor/protected-guard.mjs` (0 Class P/S changes, 0 unscoped CSS).
2. Run `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build`.
3. Run `node scripts/refactor/blog-baseline-and-verify.mjs --verify` against production build on port 5055 to verify `/` and `/pricing` are byte-identical in SSR & screenshots, and inspect `/blog` screenshots at 1920/1440/1024/768/390 (light & dark) + overflow + console errors.
