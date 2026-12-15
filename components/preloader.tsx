'use client'

import React, { useEffect, useRef, useState } from 'react'
import { AnimatedLogo } from '@/components/logo'

type PreloaderPhase = 'active' | 'exiting' | 'done'

const LOGO_ONCE_DURATION_MS = 2400
const SAFETY_FALLBACK_MS = 2800
const FADE_OUT_MS = 300

/**
 * Full-screen opaque preloader that stays visible until the complete 1Grow
 * logo animation (red -> blue -> yellow, 2.4s) finishes before revealing the page.
 */
export function Preloader() {
  const [phase, setPhase] = useState<PreloaderPhase>('active')
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    if (prefersReducedMotion) {
      setPhase('done')
      return
    }

    let animDone = false
    let pageLoaded = document.readyState === 'complete'
    let exited = false
    let fadeTimer: ReturnType<typeof setTimeout> | null = null

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const tryExit = () => {
      if (exited || !animDone || !pageLoaded) return
      exited = true
      setPhase('exiting')
      document.body.style.overflow = prevOverflow
      fadeTimer = setTimeout(() => {
        setPhase('done')
      }, FADE_OUT_MS)
    }

    const onLoad = () => {
      pageLoaded = true
      tryExit()
    }

    if (!pageLoaded) {
      window.addEventListener('load', onLoad, { once: true })
    }

    const el = containerRef.current
    const onAnimationEnd = (e: AnimationEvent) => {
      const target = e.target as HTMLElement | null
      if (
        e.animationName === 'logo-yellow-once' ||
        target?.getAttribute('data-logo-part') === 'yellow'
      ) {
        animDone = true
        tryExit()
      }
    }

    el?.addEventListener('animationend', onAnimationEnd)

    // Ensure animation plays at least its full duration even if tab was throttled
    const minTimer = setTimeout(() => {
      animDone = true
      pageLoaded = true
      tryExit()
    }, Math.max(LOGO_ONCE_DURATION_MS, SAFETY_FALLBACK_MS))

    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('load', onLoad)
      el?.removeEventListener('animationend', onAnimationEnd)
      clearTimeout(minTimer)
      if (fadeTimer) clearTimeout(fadeTimer)
    }
  }, [])

  if (phase === 'done') return null

  return (
    <div
      ref={containerRef}
      role="status"
      aria-live="polite"
      aria-busy={phase === 'active'}
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[var(--bg,#ffffff)] dark:bg-[#001039] transition-opacity duration-300 ${
        phase === 'exiting' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-4 text-center select-none">
        <AnimatedLogo
          size={56}
          mode="once"
          repeat={false}
          showWordmark={true}
          tagline="Intelligent Cloud OS"
          label="1Grow is loading"
        />
        <span className="sr-only">Loading 1Grow...</span>
      </div>
    </div>
  )
}
