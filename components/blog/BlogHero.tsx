import React from 'react'
import { BlogBreadcrumb } from './BlogBreadcrumb'
import { BlogHeroArt } from './BlogHeroArt'
import { PurpleSquiggle } from './BlogUtils'

export function BlogHero() {
  return (
    <section aria-labelledby="blog-hero-heading" className="mb-6 lg:mb-8">
      <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.95fr] lg:gap-10">
        {/* Left Column: Breadcrumb, Eyebrow, H1, Lead */}
        <div className="flex flex-col items-start">
          <BlogBreadcrumb items={[{ label: 'Blog' }]} />

          <span className="bl-anim-eyebrow mb-4 inline-flex items-center rounded-full bg-[var(--bl-lilac-100)] px-3.5 py-1.5 text-[13px] font-bold uppercase tracking-[0.08em] text-[var(--bl-primary)]">
            BLOG
          </span>

          <h1
            id="blog-hero-heading"
            className="font-display font-bold tracking-tight text-[clamp(2.75rem,1.6rem+3.6vw,4.5rem)] leading-[1.05] text-[var(--bl-ink)]"
          >
            <span className="inline-block overflow-hidden align-bottom pb-1">
              <span className="bl-anim-word-1">1Grow</span>
            </span>{' '}
            <span className="relative inline-block">
              <span className="inline-block overflow-hidden align-bottom pb-1">
                <span className="bl-anim-word-2 text-[var(--bl-primary)]">Blog</span>
              </span>
              <PurpleSquiggle
                animated
                className="pointer-events-none absolute -bottom-2 left-0 w-full h-[14px]"
              />
            </span>
          </h1>

          <p className="bl-anim-lead mt-5 max-w-[520px] text-[17px] sm:text-[18.5px] leading-[1.6] text-[var(--bl-ink-2)]">
            Industry insights, product updates, and best practices for training
            academies, rental businesses, and event companies.
          </p>
        </div>

        {/* Right Column: Layered Clay Illustration Scene */}
        <div className="flex items-center justify-center lg:justify-end lg:-mb-4">
          <BlogHeroArt />
        </div>
      </div>
    </section>
  )
}
