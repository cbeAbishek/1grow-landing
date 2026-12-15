import React from 'react'
import type { BlogPost } from '@/lib/content/types'
import { PostCard } from './PostCard'
import { PurpleSquiggle } from './BlogUtils'

export function PostGrid({ posts }: { posts: BlogPost[] }) {
  return (
    <section aria-labelledby="blog-latest-heading" className="mt-12">
      <div className="mb-5">
        <h2
          id="blog-latest-heading"
          className="font-display font-bold text-[28px] sm:text-[32px] leading-[1.2] text-[var(--bl-ink)]"
        >
          <span className="relative inline-block">
            <span>Latest</span>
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
