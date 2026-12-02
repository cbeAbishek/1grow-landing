import React from 'react'
import type { BlogPost } from '@/lib/content/types'
import { PostCard } from './PostCard'
import { PurpleSquiggle } from './BlogUtils'

export function BlogRelatedArticles({ posts }: { posts: BlogPost[] }) {
  if (posts.length === 0) return null

  return (
    <section aria-labelledby="related-articles-heading" className="mt-14">
      <div className="mb-6">
        <h2
          id="related-articles-heading"
          className="font-display font-bold text-[26px] sm:text-[30px] leading-[1.2] text-[var(--bl-ink)]"
        >
          <span className="relative inline-block">
            <span>Related</span>
            <PurpleSquiggle className="pointer-events-none absolute -bottom-2 left-0 w-full h-[10px]" />
          </span>{' '}
          Articles
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
    </section>
  )
}
