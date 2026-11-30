# Protected Files and Dependency Classification

Generated: 2026-11-28T08:25:34.011Z

## Summary

- **Class P (Protected-Exclusive):** 58 files (Never touch)
- **Class S (Shared):** 16 files (Read-only, imported by protected + eligible routes or global assets)
- **Class E (Eligible-Only):** 45 files (Can be modified or replaced)
- **Global-Effect Assets:** 7 files

## Class P — Protected-Exclusive Files (58)

These files are strictly imported ONLY by `/` or `/pricing` and must NEVER be modified:

- `app/layout.tsx`
- `app/not-found.tsx`
- `app/page.tsx`
- `app/pricing/page.tsx`
- `components/landing/hero/FloatingSymbols.tsx`
- `components/landing/hero/HeroHeadline.tsx`
- `components/landing/hero/HeroShell.tsx`
- `components/landing/hero/ModuleMarquee.tsx`
- `components/landing/hero/ShowcasePanel.tsx`
- `components/landing/hero/screens/ShowcaseScreens.tsx`
- `components/landing/hero/symbols/SymbolDefs.tsx`
- `components/landing/hero/symbols/SymbolSet.tsx`
- `components/landing/industry/IndustryCard.tsx`
- `components/landing/industry/IndustryIllustrations.tsx`
- `components/landing/industry/IndustryStage.tsx`
- `components/landing/industry/stageConfig.ts`
- `components/landing/platform/PlatformSection.tsx`
- `components/landing/platform/StackCard.tsx`
- `components/landing/platform/StackNav.tsx`
- `components/landing/platform/art/GlossyWordmark.tsx`
- `components/landing/platform/art/HeroArt.tsx`
- `components/landing/platform/art/TileIcon.tsx`
- `components/landing/platform/art/heroArtConfig.ts`
- `components/landing/platform/stackConfig.ts`
- `components/layout/reference-wave.tsx`
- `components/layout/section-head.tsx`
- `components/motion/motion-provider.tsx`
- `components/motion/reveal.tsx`
- `components/persona/persona-avatar.tsx`
- `components/section-heading.tsx`
- `components/sections/faq.tsx`
- `components/sections/faq/FaqAccordionItem.tsx`
- `components/sections/faq/FaqHelpCard.tsx`
- `components/sections/final-cta.tsx`
- `components/sections/hero.tsx`
- `components/sections/how-it-works.tsx`
- `components/sections/how-it-works/StepCard.tsx`
- `components/sections/how-it-works/StepsBackgroundDecor.tsx`
- `components/sections/how-it-works/StepsHeader.tsx`
- `components/sections/how-it-works/StepsThread.tsx`
- `components/sections/how-it-works/stepsConfig.ts`
- `components/sections/latest-blogs.tsx`
- `components/sections/pricing-preview.tsx`
- `components/sections/pricing.tsx`
- `components/sections/problems-we-solve.tsx`
- `components/sections/scale-agent-card.tsx`
- `components/sections/solo-agent-card.tsx`
- `components/sections/who-is-this-for.tsx`
- `components/sections/why-choose-us.tsx`
- `components/sections/why-choose-us/WhyUsBento.tsx`
- `components/sections/why-choose-us/WhyUsCard.tsx`
- `components/sections/why-choose-us/WhyUsIllustrations.tsx`
- `components/theme-provider.tsx`
- `components/ui/WaveDivider.tsx`
- `components/ui/action-button.tsx`
- `content/platform.ts`
- `data/persona-face.ts`
- `data/pricing.ts`

## Class S — Shared Files (16)

These files are imported by protected routes AND by at least one eligible route, or are global assets. They are **READ-ONLY**:

| File | Global Asset? | Imported by Eligible Routes |
|---|:---:|---|
| `app/globals.css` | ✅ | *(global asset)* |
| `app/hero-platform.css` | ✅ | *(global asset)* |
| `app/robots.ts` | ✅ | *(global asset)* |
| `app/sitemap.ts` | ✅ | *(global asset)* |
| `app/tokens.css` | ✅ | *(global asset)* |
| `components/layout/container.tsx` | — | `app/about/page.tsx`, `app/accessibility-statement/page.tsx`, `app/blog/[slug]/page.tsx`, `app/blog/page.tsx`, `app/code-of-conduct/page.tsx`, `app/community-guidelines/page.tsx`, `app/contact/page.tsx`, `app/cookie-policy/page.tsx`, `app/data-processing-policy/page.tsx`, `app/features/[slug]/page.tsx`, `app/features/page.tsx`, `app/legal/[slug]/page.tsx`, `app/legal/page.tsx`, `app/privacy-policy/page.tsx`, `app/refund-policy/page.tsx`, `app/solutions/page.tsx`, `app/terms-and-conditions/page.tsx`, `app/tutorials/[slug]/page.tsx`, `app/tutorials/page.tsx`, `app/use-cases/page.tsx`, `app/wishlist/page.tsx` |
| `components/logo.tsx` | — | `app/about/page.tsx`, `app/accessibility-statement/page.tsx`, `app/blog/[slug]/page.tsx`, `app/blog/page.tsx`, `app/code-of-conduct/page.tsx`, `app/community-guidelines/page.tsx`, `app/contact/page.tsx`, `app/cookie-policy/page.tsx`, `app/data-processing-policy/page.tsx`, `app/demo/page.tsx`, `app/features/[slug]/page.tsx`, `app/features/page.tsx`, `app/legal/[slug]/page.tsx`, `app/legal/page.tsx`, `app/privacy-policy/page.tsx`, `app/refund-policy/page.tsx`, `app/solutions/page.tsx`, `app/terms-and-conditions/page.tsx`, `app/tutorials/[slug]/page.tsx`, `app/tutorials/page.tsx`, `app/use-cases/page.tsx`, `app/wishlist/page.tsx` |
| `components/reveal.tsx` | — | `app/about/page.tsx`, `app/accessibility-statement/page.tsx`, `app/contact/page.tsx`, `app/cookie-policy/page.tsx`, `app/data-processing-policy/page.tsx`, `app/features/[slug]/page.tsx`, `app/features/page.tsx`, `app/privacy-policy/page.tsx`, `app/refund-policy/page.tsx`, `app/solutions/page.tsx`, `app/terms-and-conditions/page.tsx`, `app/use-cases/page.tsx` |
| `components/site-footer.tsx` | — | `app/about/page.tsx`, `app/accessibility-statement/page.tsx`, `app/blog/[slug]/page.tsx`, `app/blog/page.tsx`, `app/code-of-conduct/page.tsx`, `app/community-guidelines/page.tsx`, `app/contact/page.tsx`, `app/cookie-policy/page.tsx`, `app/data-processing-policy/page.tsx`, `app/features/[slug]/page.tsx`, `app/features/page.tsx`, `app/legal/[slug]/page.tsx`, `app/legal/page.tsx`, `app/privacy-policy/page.tsx`, `app/refund-policy/page.tsx`, `app/solutions/page.tsx`, `app/terms-and-conditions/page.tsx`, `app/tutorials/[slug]/page.tsx`, `app/tutorials/page.tsx`, `app/use-cases/page.tsx`, `app/wishlist/page.tsx` |
| `components/site-header.tsx` | — | `app/about/page.tsx`, `app/accessibility-statement/page.tsx`, `app/blog/[slug]/page.tsx`, `app/blog/page.tsx`, `app/code-of-conduct/page.tsx`, `app/community-guidelines/page.tsx`, `app/contact/page.tsx`, `app/cookie-policy/page.tsx`, `app/data-processing-policy/page.tsx`, `app/features/[slug]/page.tsx`, `app/features/page.tsx`, `app/legal/[slug]/page.tsx`, `app/legal/page.tsx`, `app/privacy-policy/page.tsx`, `app/refund-policy/page.tsx`, `app/solutions/page.tsx`, `app/terms-and-conditions/page.tsx`, `app/tutorials/[slug]/page.tsx`, `app/tutorials/page.tsx`, `app/use-cases/page.tsx`, `app/wishlist/page.tsx` |
| `content/landing.ts` | — | `app/about/page.tsx`, `app/accessibility-statement/page.tsx`, `app/blog/[slug]/page.tsx`, `app/blog/page.tsx`, `app/code-of-conduct/page.tsx`, `app/community-guidelines/page.tsx`, `app/contact/page.tsx`, `app/cookie-policy/page.tsx`, `app/data-processing-policy/page.tsx`, `app/features/[slug]/page.tsx`, `app/features/page.tsx`, `app/legal/[slug]/page.tsx`, `app/legal/page.tsx`, `app/privacy-policy/page.tsx`, `app/refund-policy/page.tsx`, `app/solutions/page.tsx`, `app/terms-and-conditions/page.tsx`, `app/tutorials/[slug]/page.tsx`, `app/tutorials/page.tsx`, `app/use-cases/page.tsx`, `app/wishlist/page.tsx` |
| `lib/seo-config.ts` | — | `app/about/page.tsx`, `app/accessibility-statement/page.tsx`, `app/blog/[slug]/page.tsx`, `app/blog/page.tsx`, `app/code-of-conduct/page.tsx`, `app/community-guidelines/page.tsx`, `app/cookie-policy/page.tsx`, `app/data-processing-policy/page.tsx`, `app/demo/page.tsx`, `app/features/[slug]/page.tsx`, `app/features/page.tsx`, `app/legal/[slug]/page.tsx`, `app/legal/page.tsx`, `app/privacy-policy/page.tsx`, `app/refund-policy/page.tsx`, `app/solutions/page.tsx`, `app/terms-and-conditions/page.tsx`, `app/tutorials/[slug]/page.tsx`, `app/tutorials/page.tsx` |
| `lib/seo.ts` | — | `app/about/page.tsx`, `app/accessibility-statement/page.tsx`, `app/blog/[slug]/page.tsx`, `app/blog/page.tsx`, `app/code-of-conduct/page.tsx`, `app/community-guidelines/page.tsx`, `app/cookie-policy/page.tsx`, `app/data-processing-policy/page.tsx`, `app/demo/page.tsx`, `app/features/[slug]/page.tsx`, `app/features/page.tsx`, `app/legal/[slug]/page.tsx`, `app/legal/page.tsx`, `app/privacy-policy/page.tsx`, `app/refund-policy/page.tsx`, `app/solutions/page.tsx`, `app/terms-and-conditions/page.tsx`, `app/tutorials/[slug]/page.tsx`, `app/tutorials/page.tsx` |
| `lib/utils.ts` | — | `app/about/page.tsx`, `app/accessibility-statement/page.tsx`, `app/admin/page.tsx`, `app/blog/[slug]/page.tsx`, `app/blog/page.tsx`, `app/code-of-conduct/page.tsx`, `app/community-guidelines/page.tsx`, `app/contact/page.tsx`, `app/cookie-policy/page.tsx`, `app/data-processing-policy/page.tsx`, `app/demo/page.tsx`, `app/features/[slug]/page.tsx`, `app/features/page.tsx`, `app/legal/[slug]/page.tsx`, `app/legal/page.tsx`, `app/privacy-policy/page.tsx`, `app/refund-policy/page.tsx`, `app/solutions/page.tsx`, `app/terms-and-conditions/page.tsx`, `app/tutorials/[slug]/page.tsx`, `app/tutorials/page.tsx`, `app/use-cases/page.tsx`, `app/wishlist/page.tsx` |
| `next.config.mjs` | ✅ | *(global asset)* |
| `postcss.config.mjs` | ✅ | *(global asset)* |

## Class E — Eligible-Only Files (45)

- `app/about/page.tsx`
- `app/accessibility-statement/page.tsx`
- `app/admin/page.tsx`
- `app/blog/[slug]/page.tsx`
- `app/blog/page.tsx`
- `app/code-of-conduct/page.tsx`
- `app/community-guidelines/page.tsx`
- `app/contact/page.tsx`
- `app/cookie-policy/page.tsx`
- `app/data-processing-policy/page.tsx`
- `app/demo/page.tsx`
- `app/features/[slug]/page.tsx`
- `app/features/page.tsx`
- `app/legal/[slug]/page.tsx`
- `app/legal/page.tsx`
- `app/privacy-policy/page.tsx`
- `app/refund-policy/page.tsx`
- `app/solutions/page.tsx`
- `app/terms-and-conditions/page.tsx`
- `app/tutorials/[slug]/page.tsx`
- `app/tutorials/page.tsx`
- `app/use-cases/page.tsx`
- `app/wishlist/page.tsx`
- `components/content/breadcrumbs.tsx`
- `components/content/code-block.tsx`
- `components/content/content-layout.tsx`
- `components/content/markdown-renderer.tsx`
- `components/content/newsletter-cta.tsx`
- `components/content/related-posts.tsx`
- `components/content/search.tsx`
- `components/content/social-share.tsx`
- `components/content/table-of-contents.tsx`
- `components/legal-page.tsx`
- `components/sections/feature-hero.tsx`
- `components/ui/button.tsx`
- `components/ui/hero.tsx`
- `components/wishlist-form.tsx`
- `components/wishlist-success.tsx`
- `data/blog/posts.json`
- `data/features.ts`
- `data/legal/pages.json`
- `data/tutorials/tutorials.json`
- `lib/content/index.ts`
- `lib/content/types.ts`
- `lib/location-client.ts`
