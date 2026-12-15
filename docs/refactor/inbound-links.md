# Inbound Link Contract from Protected Routes

This contract lists every internal URL and anchor referenced directly or indirectly by `/` and `/pricing`.
**Hard Rule:** Every destination and every anchor ID must remain valid, working, and properly positioned below the floating nav throughout the refactoring.

| Inbound Destination (`href`) | Target Route | Anchor ID | Referenced in |
|---|---|:---:|---|
| `/` | `/` | — | `components/site-footer.tsx`, `components/site-header.tsx` |
| `/about` | `/about` | — | `components/site-footer.tsx`, `content/landing.ts` |
| `/accessibility-statement` | `/accessibility-statement` | — | `content/landing.ts` |
| `/blog` | `/blog` | — | `components/site-footer.tsx`, `content/landing.ts` |
| `/blog/multi-branch-rental-business-management` | `/blog/multi-branch-rental-business-management` | — | `content/landing.ts` |
| `/blog/replacing-spreadsheets-with-saas-erp` | `/blog/replacing-spreadsheets-with-saas-erp` | — | `content/landing.ts` |
| `/blog/save-10-hours-weekly-single-erp` | `/blog/save-10-hours-weekly-single-erp` | — | `content/landing.ts` |
| `/code-of-conduct` | `/code-of-conduct` | — | `content/landing.ts` |
| `/community-guidelines` | `/community-guidelines` | — | `content/landing.ts` |
| `/contact` | `/contact` | — | `components/site-footer.tsx`, `content/landing.ts` |
| `/cookie-policy` | `/cookie-policy` | — | `content/landing.ts` |
| `/demo` | `/demo` | — | `components/site-footer.tsx` |
| `/features` | `/features` | — | `components/site-footer.tsx`, `content/landing.ts` |
| `/features/fee-collection` | `/features/fee-collection` | — | `content/landing.ts` |
| `/features/mobile-app` | `/features/mobile-app` | — | `content/landing.ts` |
| `/features/multi-tenant-architecture` | `/features/multi-tenant-architecture` | — | `content/landing.ts` |
| `/pricing` | `/pricing` | — | `components/site-footer.tsx`, `content/landing.ts` |
| `/privacy-policy` | `/privacy-policy` | — | `components/site-footer.tsx`, `content/landing.ts` |
| `/refund-policy` | `/refund-policy` | — | `components/site-footer.tsx`, `content/landing.ts` |
| `/solutions` | `/solutions` | — | `components/site-footer.tsx`, `components/site-header.tsx`, `content/landing.ts` |
| `/solutions#dance-academy` | `/solutions` | `#dance-academy` | `content/landing.ts` |
| `/solutions#event-company` | `/solutions` | `#event-company` | `content/landing.ts` |
| `/solutions#martial-arts` | `/solutions` | `#martial-arts` | `content/landing.ts` |
| `/solutions#music-school` | `/solutions` | `#music-school` | `content/landing.ts` |
| `/solutions#photography-studio` | `/solutions` | `#photography-studio` | `content/landing.ts` |
| `/solutions#rental-business` | `/solutions` | `#rental-business` | `content/landing.ts` |
| `/solutions#swimming-academy` | `/solutions` | `#swimming-academy` | `content/landing.ts` |
| `/solutions#tuition-centre` | `/solutions` | `#tuition-centre` | `content/landing.ts` |
| `/solutions#wedding-planner` | `/solutions` | `#wedding-planner` | `content/landing.ts` |
| `/solutions#yoga-studio` | `/solutions` | `#yoga-studio` | `content/landing.ts` |
| `/terms-and-conditions` | `/terms-and-conditions` | — | `components/site-footer.tsx`, `content/landing.ts` |
| `/tutorials` | `/tutorials` | — | `components/site-footer.tsx`, `content/landing.ts` |
| `/tutorials/getting-started-with-1Grow` | `/tutorials/getting-started-with-1Grow` | — | `content/landing.ts` |
| `/use-cases` | `/use-cases` | — | `components/site-footer.tsx`, `content/landing.ts` |
| `/wishlist` | `/wishlist` | — | `components/landing/hero/HeroHeadline.tsx`, `components/sections/final-cta.tsx`, `components/sections/modules.tsx`, `components/sections/pricing.tsx`, `components/site-header.tsx` |
| `#` | `/` | `#` | `components/site-footer.tsx` |
| `#how-it-works` | `/` | `#how-it-works` | `components/landing/hero/HeroHeadline.tsx` |
