'use client'

import React, { useEffect, useState } from 'react'
import { ChevronDown, List } from 'lucide-react'
import type { TocItem } from '@/lib/content/types'
import { cn } from '@/lib/utils'

export function BlogArticleToc({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? '')

  useEffect(() => {
    if (items.length === 0) return

    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null)

    if (headings.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((e) => e.isIntersecting)
        if (visible?.target?.id) {
          setActiveId(visible.target.id)
        }
      },
      { rootMargin: '-100px 0px -65% 0px', threshold: 0.1 }
    )

    headings.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [items])

  if (items.length === 0) return null

  return (
    <>
      {/* Mobile / Tablet Collapsible Disclosure (< 1024px) */}
      <details className="bl-surface mb-6 rounded-[24px] p-4 lg:hidden group">
        <summary className="bl-focus-ring flex cursor-pointer list-none items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--bl-ink-3)]">
          <span className="inline-flex items-center gap-2">
            <List className="size-4 text-[var(--bl-primary)]" aria-hidden="true" />
            On this page
          </span>
          <ChevronDown className="size-4 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
        </summary>
        <nav aria-label="Table of contents" className="mt-3 border-t border-[var(--bl-surface-border)] pt-3">
          <ol className="space-y-1.5">
            {items.map((item) => {
              const isNested = item.level >= 3
              return (
                <li key={item.id} className={isNested ? 'pl-3.5' : undefined}>
                  <a
                    href={`#${item.id}`}
                    className={cn(
                      'bl-focus-ring block rounded-lg px-2.5 py-1.5 text-[13.5px] leading-snug transition-colors',
                      activeId === item.id
                        ? 'bg-[var(--bl-lilac-100)] font-semibold text-[var(--bl-primary)]'
                        : 'text-[var(--bl-ink-2)] hover:text-[var(--bl-primary)]'
                    )}
                  >
                    {item.title}
                  </a>
                </li>
              )
            })}
          </ol>
        </nav>
      </details>

      {/* Desktop Sticky Sidebar (>= 1024px) */}
      <aside className="hidden lg:block">
        <nav
          aria-label="Table of contents"
          className="bl-surface sticky top-[calc(var(--nav-top,16px)+var(--nav-h,64px)+24px)] rounded-[24px] p-5"
        >
          <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--bl-ink-3)]">
            <List className="size-3.5 text-[var(--bl-primary)]" aria-hidden="true" />
            On this page
          </p>
          <ol className="space-y-1">
            {items.map((item) => {
              const isNested = item.level >= 3
              const isActive = activeId === item.id
              return (
                <li key={item.id} className={isNested ? 'pl-3.5' : undefined}>
                  <a
                    href={`#${item.id}`}
                    className={cn(
                      'bl-focus-ring block rounded-xl px-2.5 py-1.5 text-[13.5px] leading-snug transition-colors',
                      isActive
                        ? 'bg-[var(--bl-lilac-100)] font-semibold text-[var(--bl-primary)]'
                        : 'text-[var(--bl-ink-2)] hover:bg-[var(--bl-lilac-50)] hover:text-[var(--bl-primary)]'
                    )}
                  >
                    {item.title}
                  </a>
                </li>
              )
            })}
          </ol>
        </nav>
      </aside>
    </>
  )
}
