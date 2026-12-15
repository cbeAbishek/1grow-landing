import React from 'react'
import { BlogEndWave } from './BlogEndWave'

export function BlogPageShell({ children }: { children: React.ReactNode }) {
  return (
    <div data-page="blog" className="bl-root min-h-dvh flex flex-col">
      {/* Static organic purple shapes behind content */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* Top-right big swoosh behind mascot */}
        <svg
          viewBox="0 0 760 620"
          fill="none"
          className="absolute -right-24 -top-8 w-[58vw] max-w-[780px] opacity-70"
        >
          <path
            d="M760,0 L760,520 C640,560 510,500 410,420 C310,340 240,210 110,160 C40,132 0,80 0,0 Z"
            fill="var(--bl-shape-2)"
          />
        </svg>
      </div>

      {/* Main content clearing floating nav + 24px */}
      <main className="relative z-10 flex-1 pt-[calc(var(--nav-top,16px)+var(--nav-h,64px)+24px)] pb-12 sm:pb-16">
        <div className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-12">
          {children}
        </div>
      </main>

      {/* Static 3-layer lilac-to-footer wave */}
      <BlogEndWave />
    </div>
  )
}
