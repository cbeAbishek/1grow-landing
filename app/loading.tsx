import React from 'react'
import { AnimatedLogo } from '@/components/logo'

export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="fixed inset-0 z-100 flex flex-col items-center justify-center bg-[var(--bg,#ffffff)]/80 dark:bg-[#001039]/85 backdrop-blur-md transition-opacity duration-300"
    >
      <div className="flex flex-col items-center gap-4 text-center select-none">
        <AnimatedLogo
          size={56}
          mode="loader"
          showWordmark={true}
          tagline="Intelligent Cloud OS"
          label="1Grow is loading"
        />
        <span className="sr-only">Loading 1Grow...</span>
      </div>
    </div>
  )
}
