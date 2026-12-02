import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Calendar, Clock, ChevronRight } from 'lucide-react'
import type { BlogPost } from '@/lib/content/types'
import { formatBlogDate, getCategoryBadgeStyle } from './BlogUtils'

export function PostCard({ post }: { post: BlogPost }) {
  const badge = getCategoryBadgeStyle(post.category)

  return (
    <article className="bl-card bl-surface group relative flex h-full flex-col overflow-hidden rounded-[28px] p-2">
      {post.featuredImage && (
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-[var(--bl-lilac-100)]">
          <Image
            src={post.featuredImage}
            alt={post.title}
            fill
            loading="lazy"
            sizes="(min-width: 1024px) 384px, (min-width: 640px) 50vw, 100vw"
            className="bl-card-img h-full w-full object-cover object-top transition-transform duration-400"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col p-4">
        <span
          className="mb-3 inline-flex w-fit items-center rounded-full px-3 py-1 text-[12px] font-bold tracking-wide"
          style={{
            color: badge.text,
            backgroundColor: badge.bg,
          }}
        >
          {post.category}
        </span>

        <h3 className="bl-card-title font-display font-bold text-[20px] sm:text-[21px] leading-[1.25] text-[var(--bl-ink)] line-clamp-2 transition-colors duration-200">
          <Link
            href={`/blog/${post.slug}`}
            className="bl-focus-ring rounded after:absolute after:inset-0 after:z-10"
          >
            {post.title}
          </Link>
        </h3>

        <p className="mt-2.5 text-[15px] leading-[1.55] text-[var(--bl-ink-2)] line-clamp-2">
          {post.description}
        </p>

        <div className="mt-auto pt-4">
          <p className="mb-2 text-[12px] font-medium text-[var(--bl-ink-3)]">
            {post.author.name}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 text-[13px] font-medium text-[var(--bl-ink-3)]">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="size-3.5" aria-hidden="true" />
                <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5" aria-hidden="true" />
                {post.readingTime} min read
              </span>
            </div>

            <span className="inline-flex items-center gap-1 font-semibold text-[var(--bl-primary)]">
              Read more
              <ChevronRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}
