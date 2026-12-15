import React from 'react'
import { BarChart3, Layers, BookOpen, Briefcase, Tag } from 'lucide-react'
import { BlogSearch, type BlogSearchItem } from './BlogSearch'
import { PurpleSquiggle } from './BlogUtils'

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'Industry Insights': BarChart3,
  'Product Updates': Layers,
  'How-To Guides': BookOpen,
  'Case Studies': Briefcase,
}

export function BlogCategorySection({
  categories,
  searchItems,
}: {
  categories: string[]
  searchItems: BlogSearchItem[]
}) {
  return (
    <section aria-labelledby="blog-categories-heading" className="mt-12">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2
            id="blog-categories-heading"
            className="font-display font-bold text-[28px] sm:text-[32px] leading-[1.2] text-[var(--bl-ink)]"
          >
            <span className="relative inline-block">
              <span>Explore</span>
              <PurpleSquiggle className="pointer-events-none absolute -bottom-2 left-0 w-full h-[10px]" />
            </span>{' '}
            by Category
          </h2>
        </div>

        <BlogSearch items={searchItems} basePath="/blog" placeholder="Search articles..." />
      </div>

      <div
        role="list"
        aria-label="Blog categories"
        className="bl-no-scrollbar mt-5 flex gap-3.5 overflow-x-auto pb-2 snap-x snap-mandatory lg:grid lg:grid-cols-4 lg:gap-4 lg:overflow-visible lg:pb-0"
      >
        {categories.map((cat) => {
          const Icon = CATEGORY_ICONS[cat] || Tag
          return (
            <div
              key={cat}
              role="listitem"
              className="bl-surface bl-pill-hover snap-start shrink-0 flex h-[52px] items-center justify-center gap-2.5 rounded-full px-5 text-[15.5px] font-semibold text-[var(--bl-ink)] lg:shrink"
            >
              <Icon className="size-[20px] shrink-0 text-[var(--bl-primary)]" aria-hidden="true" />
              <span className="whitespace-nowrap">{cat}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
