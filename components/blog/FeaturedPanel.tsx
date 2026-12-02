import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Clock, Star, Calendar } from 'lucide-react'
import type { BlogPost } from '@/lib/content/types'
import { formatBlogDate } from './BlogUtils'

export function FeaturedPanel({ post }: { post: BlogPost }) {
  return (
    <article
      aria-label={`Featured article: ${post.title}`}
      className="bl-featured-panel bl-surface group relative overflow-hidden rounded-[36px] min-h-[320px] p-6 sm:p-8 lg:p-10"
    >
      {/* Organic purple curved backdrop shape on the right ~55% */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-full lg:w-[58%] opacity-90"
      >
        <svg
          viewBox="0 0 680 420"
          preserveAspectRatio="none"
          className="h-full w-full block"
        >
          <defs>
            <linearGradient id="bl-feat-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--bl-panel-backdrop-from)" />
              <stop offset="100%" stopColor="var(--bl-panel-backdrop-to)" />
            </linearGradient>
          </defs>
          <path
            d="M120,0 L680,0 L680,420 L40,420 C-10,330 20,210 70,130 C105,74 108,32 120,0 Z"
            fill="url(#bl-feat-bg)"
          />
        </svg>
      </div>

      <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1fr_1.05fr] lg:gap-10">
        {/* Left Content (~45-48%) */}
        <div className="flex flex-col items-start">
          <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-[var(--bl-primary)]/30 bg-[var(--bl-lilac-50)] px-3.5 py-1 text-[13px] font-bold text-[var(--bl-primary)]">
            <Star className="size-3.5 fill-current" aria-hidden="true" />
            Featured
          </span>

          <h2 className="font-display font-bold text-[clamp(1.75rem,1.2rem+1.4vw,2.25rem)] leading-[1.15] text-[var(--bl-ink)] line-clamp-3">
            <Link
              href={`/blog/${post.slug}`}
              className="bl-focus-ring rounded transition-colors group-hover:text-[var(--bl-primary)] after:absolute after:inset-0 after:z-10"
            >
              {post.title}
            </Link>
          </h2>

          <p className="mt-3.5 max-w-xl text-[16px] sm:text-[17px] leading-[1.55] text-[var(--bl-ink-2)] line-clamp-3">
            {post.description}
          </p>

          <div className="mt-6">
            <span className="bl-btn-primary inline-flex h-[52px] items-center gap-2.5 rounded-full px-7 text-[16px] font-bold">
              <span>Read Article</span>
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13.5px] font-medium text-[var(--bl-ink-3)]">
            <span>By {post.author.name}</span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-4" aria-hidden="true" />
              <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4" aria-hidden="true" />
              {post.readingTime} min read
            </span>
          </div>
        </div>

        {/* Right Visual: Cover Image Frame */}
        {post.featuredImage && (
          <div className="flex justify-center lg:justify-end">
            <div className="bl-featured-frame relative aspect-[4/3] w-full max-w-[440px] overflow-hidden rounded-[28px] border-[6px] border-white dark:border-white/15 bg-[var(--bl-lilac-100)] shadow-[0_22px_45px_-16px_rgba(91,33,182,0.35)] transition-transform duration-300 lg:-rotate-2">
              <Image
                src={post.featuredImage}
                alt={post.title}
                fill
                priority
                sizes="(min-width: 1024px) 440px, (min-width: 640px) 420px, 100vw"
                className="h-full w-full object-cover object-top"
              />
            </div>
          </div>
        )}
      </div>
    </article>
  )
}
