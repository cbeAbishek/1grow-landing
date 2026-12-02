import React from 'react'
import { ArrowRight, Mail } from 'lucide-react'

export function BlogNewsletterBanner() {
  return (
    <section aria-label="Stay updated" className="mt-12">
      <div
        className="bl-surface rounded-[28px] p-6 sm:p-8"
        style={{
          background:
            'linear-gradient(155deg, var(--bl-lilac-100) 0%, var(--bl-panel-backdrop-to) 100%)',
        }}
      >
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[var(--bl-primary)] text-white shadow-md">
              <Mail className="size-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-[20px] font-bold text-[var(--bl-ink)]">
                Stay updated
              </h2>
              <p className="mt-1 text-[14.5px] text-[var(--bl-ink-2)]">
                Get the latest tutorials and product updates delivered to your inbox.
              </p>
            </div>
          </div>

          <a
            href="/wishlist"
            target="_blank"
            rel="noopener noreferrer"
            className="bl-btn-primary bl-focus-ring inline-flex h-12 shrink-0 items-center gap-2 rounded-full px-6 text-[15px] font-bold"
          >
            <span>Join Wishlist</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
