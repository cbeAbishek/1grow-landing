'use client'

import React, { useState, useMemo } from 'react'
import Link from 'next/link'
import { Search as SearchIcon, X } from 'lucide-react'

export interface BlogSearchItem {
  slug: string
  title: string
  description: string
  category?: string
}

export function BlogSearch({
  items,
  basePath = '/blog',
  placeholder = 'Search articles...',
}: {
  items: BlogSearchItem[]
  basePath?: string
  placeholder?: string
}) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return []
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category?.toLowerCase().includes(q)
    )
  }, [query, items])

  return (
    <div role="search" className="relative w-full md:w-[340px] lg:w-[380px]">
      <div className="bl-surface flex h-12 items-center gap-3 rounded-full px-4 transition-shadow duration-200 focus-within:border-[var(--bl-primary)] focus-within:ring-[3px] focus-within:ring-[rgba(124,58,237,0.25)]">
        <SearchIcon className="size-5 shrink-0 text-[var(--bl-primary)]" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          aria-label="Search articles"
          className="w-full bg-transparent text-[15px] text-[var(--bl-ink)] outline-none placeholder:text-[var(--bl-ink-3)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="bl-focus-ring shrink-0 rounded-full p-1 text-[var(--bl-ink-3)] transition-colors hover:text-[var(--bl-ink)]"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {query && filtered.length > 0 && (
        <ul className="absolute z-30 mt-2 w-full rounded-[24px] border border-[var(--bl-surface-border)] bg-[var(--bl-surface-solid)] p-2 shadow-[var(--bl-shadow-card-hover)]">
          {filtered.slice(0, 8).map((item) => (
            <li key={item.slug}>
              <Link
                href={`${basePath}/${item.slug}`}
                onClick={() => setQuery('')}
                className="bl-focus-ring block rounded-2xl px-3.5 py-2.5 text-sm transition-colors hover:bg-[var(--bl-lilac-100)]"
              >
                <p className="font-semibold text-[var(--bl-ink)] line-clamp-1">{item.title}</p>
                {item.category && (
                  <p className="mt-0.5 text-xs font-medium text-[var(--bl-primary)]">{item.category}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {query && filtered.length === 0 && (
        <div className="absolute z-30 mt-2 w-full rounded-[24px] border border-[var(--bl-surface-border)] bg-[var(--bl-surface-solid)] p-4 text-center text-sm text-[var(--bl-ink-3)] shadow-[var(--bl-shadow-card-hover)]">
          No results found for &ldquo;{query}&rdquo;
        </div>
      )}
    </div>
  )
}
