import React from 'react'
import { BlogEndWave } from './BlogEndWave'

export function BlogArticleShell({ children }: { children: React.ReactNode }) {
  return (
    <div data-page="blog" className="bl-root bl-article-root min-h-dvh flex flex-col">
      {/* Main reading content clearing floating nav + 24px, clean smooth lavender wash */}
      <main className="relative z-10 flex-1 pt-[calc(var(--nav-top,16px)+var(--nav-h,64px)+24px)] pb-12 sm:pb-16">
        <div className="mx-auto w-full max-w-[1160px] px-5 sm:px-8 lg:px-10">
          {children}
        </div>
      </main>

      {/* Static 3-layer lilac-to-footer wave */}
      <BlogEndWave />
    </div>
  )
}
