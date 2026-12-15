'use client'

import React from 'react'
import '@/components/use-cases/use-cases.css'
import { UseCasesMascotArt } from '@/components/use-cases/UseCasesMascotArt'

/**
 * Blog hero artwork: 1Grow mascot in laptop/writing pose.
 */
export function BlogHeroArt() {
  return (
    <div className="relative mx-auto w-full max-w-[420px] sm:max-w-[460px] lg:max-w-[520px]">
      <UseCasesMascotArt variant="blog" />
    </div>
  )
}
