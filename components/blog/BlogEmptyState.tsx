import React from 'react'

export function BlogEmptyState() {
  return (
    <div className="bl-surface mt-8 flex flex-col items-center justify-center rounded-[28px] px-6 py-16 text-center">
      <svg
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="mb-4 size-14"
      >
        <circle cx="32" cy="28" r="16" fill="var(--bl-lilac-100)" />
        <path
          d="M32 16 C25.5 16 21 20.5 21 27 C21 31.2 23.5 34.4 25.5 37 C26.4 38.2 27 39.6 27 41 L37 41 C37 39.6 37.6 38.2 38.5 37 C40.5 34.4 43 31.2 43 27 C43 20.5 38.5 16 32 16 Z"
          fill="#f59e0b"
        />
        <rect x="28" y="43" width="8" height="4" rx="2" fill="var(--bl-ink-3)" />
      </svg>
      <p className="font-display text-lg font-bold text-[var(--bl-ink)]">
        No articles found.
      </p>
      <p className="mt-1.5 text-sm text-[var(--bl-ink-2)]">
        Check back soon for new content.
      </p>
    </div>
  )
}
