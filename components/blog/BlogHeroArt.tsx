'use client'

import React, { useEffect, useRef, useState } from 'react'

export function BlogHeroArt() {
  const containerRef = useRef<HTMLDivElement>(null)
  const [offscreen, setOffscreen] = useState(false)
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const obs = new IntersectionObserver(
      ([entry]) => setOffscreen(!entry.isIntersecting),
      { threshold: 0.05 }
    )
    obs.observe(el)

    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mqFine = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (mqMotion.matches || !mqFine.matches) {
      return () => obs.disconnect()
    }

    let rafId = 0
    const onMove = (e: PointerEvent) => {
      if (rafId) return
      rafId = requestAnimationFrame(() => {
        rafId = 0
        const nx = (e.clientX / window.innerWidth - 0.5) * -2
        const ny = (e.clientY / window.innerHeight - 0.5) * -2
        setOffset({ x: nx, y: ny })
      })
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      obs.disconnect()
      window.removeEventListener('pointermove', onMove)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      data-offscreen={offscreen ? 'true' : 'false'}
      aria-hidden="true"
      className="pointer-events-none select-none relative mx-auto w-full max-w-[440px] lg:max-w-[480px] hidden min-[400px]:block"
      style={{
        filter: 'drop-shadow(0 14px 18px rgba(60, 20, 120, 0.22))',
      }}
    >
      <svg
        viewBox="0 0 460 340"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto overflow-visible"
      >
        <defs>
          <linearGradient id="bl-helmet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#e5def8" />
          </linearGradient>
          <linearGradient id="bl-suit" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
          <linearGradient id="bl-book-orange" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
          <linearGradient id="bl-book-purple" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#6d28d9" />
          </linearGradient>
          <linearGradient id="bl-bulb" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
          <radialGradient id="bl-bulb-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde047" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft base ground shadow */}
        <ellipse cx="185" cy="314" rx="112" ry="14" fill="rgba(91, 33, 182, 0.14)" />

        {/* Purple burst strokes left of mascot */}
        <g stroke="#7c3aed" strokeWidth="4.5" strokeLinecap="round" className="hidden md:inline">
          <line x1="28" y1="128" x2="48" y2="136" />
          <line x1="20" y1="158" x2="44" y2="158" />
          <line x1="30" y1="188" x2="50" y2="178" />
        </g>

        {/* Twinkling Sparkles */}
        <g className="bl-idle-twinkle-a" style={{ transformOrigin: '66px 76px' }}>
          <path d="M66 64 L69 73 L78 76 L69 79 L66 88 L63 79 L54 76 L63 73 Z" fill="#a855f7" />
        </g>
        <g className="bl-idle-twinkle-b hidden md:inline" style={{ transformOrigin: '295px 46px' }}>
          <path d="M295 36 L297.5 43.5 L305 46 L297.5 48.5 L295 56 L292.5 48.5 L285 46 L292.5 43.5 Z" fill="#f59e0b" />
        </g>

        {/* Glowing Light Bulb (top-right, hidden < 768px) */}
        <g
          className="bl-anim-art-bulb hidden md:inline"
          style={{
            transform: `translate3d(${offset.x * 14}px, ${offset.y * 14}px, 0)`,
            transition: 'transform 160ms ease-out',
          }}
        >
          <circle cx="384" cy="64" r="38" fill="url(#bl-bulb-glow)" className="bl-idle-bulb" />
          <g stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" className="bl-idle-bulb">
            <line x1="384" y1="18" x2="384" y2="28" />
            <line x1="418" y1="32" x2="411" y2="39" />
            <line x1="350" y1="32" x2="357" y2="39" />
            <line x1="430" y1="64" x2="420" y2="64" stroke="#7c3aed" />
            <line x1="338" y1="64" x2="348" y2="64" stroke="#7c3aed" />
          </g>
          <path
            d="M384 36 C369 36 359 47 359 61 C359 71 365 78 370 84 C372 87 373 90 373 94 L395 94 C395 90 396 87 398 84 C403 78 409 71 409 61 C409 47 399 36 384 36 Z"
            fill="url(#bl-bulb)"
          />
          <path d="M370 52 C370 46 375 42 381 42" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" opacity="0.75" />
          <rect x="374" y="95" width="20" height="7" rx="3" fill="#94a3b8" />
          <rect x="376" y="103" width="16" height="6" rx="3" fill="#64748b" />
        </g>

        {/* Floating UI Window Card (right, hidden < 1024px) */}
        <g
          className="bl-anim-art-window hidden lg:inline"
          style={{
            transform: `translate3d(${offset.x * 11}px, ${offset.y * 11}px, 0)`,
            transition: 'transform 160ms ease-out',
          }}
        >
          <g className="bl-idle-window" transform="translate(278, 118) rotate(5)">
            <rect x="0" y="0" width="144" height="106" rx="18" fill="#ffffff" stroke="#ddd6fe" strokeWidth="2.5" />
            <rect x="0" y="0" width="144" height="24" rx="18" fill="#f5f3ff" />
            <circle cx="16" cy="12" r="4" fill="#ef4444" />
            <circle cx="29" cy="12" r="4" fill="#f59e0b" />
            <circle cx="42" cy="12" r="4" fill="#22c55e" />
            <rect x="14" y="36" width="52" height="52" rx="10" fill="#ede9fe" />
            <path d="M24 72 L36 56 L46 66 L54 58 L60 72 Z" fill="#8b5cf6" opacity="0.7" />
            <circle cx="30" cy="48" r="5" fill="#f59e0b" />
            <rect x="74" y="38" width="56" height="8" rx="4" fill="#7c3aed" opacity="0.8" />
            <rect x="74" y="53" width="46" height="6" rx="3" fill="#cbd5e1" />
            <rect x="74" y="65" width="52" height="6" rx="3" fill="#cbd5e1" />
            <rect x="74" y="77" width="36" height="6" rx="3" fill="#cbd5e1" />
          </g>
        </g>

        {/* Stack of Two Books under Window (hidden < 1024px) */}
        <g
          className="bl-anim-art-books hidden lg:inline"
          style={{
            transform: `translate3d(${offset.x * 8}px, ${offset.y * 8}px, 0)`,
            transition: 'transform 160ms ease-out',
          }}
        >
          {/* Bottom Orange Book */}
          <rect x="278" y="274" width="136" height="32" rx="10" fill="url(#bl-book-orange)" />
          <rect x="286" y="280" width="118" height="10" rx="5" fill="#ffffff" opacity="0.25" />
          <rect x="284" y="294" width="122" height="6" rx="3" fill="#fff7ed" opacity="0.9" />
          {/* Top Purple Book */}
          <rect x="290" y="242" width="122" height="32" rx="10" fill="url(#bl-book-purple)" />
          <rect x="298" y="248" width="104" height="10" rx="5" fill="#ffffff" opacity="0.22" />
          <rect x="296" y="262" width="108" height="6" rx="3" fill="#f5f3ff" opacity="0.9" />
        </g>

        {/* Friendly Robot/Astronaut Mascot holding Open Orange Book */}
        <g
          className="bl-anim-art-mascot"
          style={{
            transform: `translate3d(${offset.x * 6}px, ${offset.y * 6}px, 0)`,
            transition: 'transform 160ms ease-out',
          }}
        >
          <g className="bl-idle-mascot" style={{ transformOrigin: '185px 190px' }}>
            {/* Blue Suit Body */}
            <rect x="128" y="182" width="114" height="106" rx="44" fill="url(#bl-suit)" />
            {/* Suit White Highlight */}
            <path d="M144 202 C144 192 154 188 164 188" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" opacity="0.35" />

            {/* Legs / Boots */}
            <rect x="142" y="270" width="32" height="34" rx="14" fill="#1e3a8a" />
            <rect x="196" y="270" width="32" height="34" rx="14" fill="#1e3a8a" />

            {/* Red Headphones */}
            <rect x="92" y="102" width="22" height="44" rx="11" fill="#e11d48" />
            <rect x="256" y="102" width="22" height="44" rx="11" fill="#e11d48" />
            <path d="M104 106 C104 50 266 50 266 106" stroke="#f43f5e" strokeWidth="10" strokeLinecap="round" fill="none" />

            {/* Rounded Helmet */}
            <rect x="108" y="58" width="154" height="132" rx="62" fill="url(#bl-helmet)" />
            {/* 1Grow Colour Stripes on Top of Helmet */}
            <path d="M150 62 C164 56 206 56 220 62" stroke="#f30928" strokeWidth="7" strokeLinecap="round" />
            <path d="M160 72 C172 68 198 68 210 72" stroke="#f2a700" strokeWidth="6" strokeLinecap="round" />
            <path d="M170 81 C180 79 190 79 200 81" stroke="#0b6ada" strokeWidth="5" strokeLinecap="round" />
            {/* Helmet Clay Highlight */}
            <path d="M126 94 C130 78 144 70 160 68" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" opacity="0.9" />

            {/* Dark Visor */}
            <rect x="128" y="92" width="114" height="74" rx="34" fill="#1b1630" />
            {/* Visor Glare */}
            <path d="M142 106 C146 100 156 98 166 98" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" opacity="0.35" />
            {/* Smiling Face (curved eyes + smile) */}
            <path d="M154 126 C158 118 168 118 172 126" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M198 126 C202 118 212 118 216 126" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" />
            <path d="M172 142 C178 151 192 151 198 142" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" />

            {/* Open Orange Book held in front */}
            <g transform="translate(122, 206)">
              <path d="M0 12 C28 2 50 4 63 14 L63 72 C50 64 28 62 0 72 Z" fill="url(#bl-book-orange)" />
              <path d="M126 12 C98 2 76 4 63 14 L63 72 C76 64 98 62 126 72 Z" fill="#ea580c" />
              <path d="M8 17 C30 10 48 12 60 20 L60 64 C48 58 30 56 8 64 Z" fill="#fff7ed" />
              <path d="M118 17 C96 10 78 12 66 20 L66 64 C78 58 96 56 118 64 Z" fill="#ffffff" />
              {/* Mini 1Grow mark on right page */}
              <g transform="translate(79, 27) scale(0.14)">
                <path fill="#f30928" d="M61.093 0h38c-1.95 25.36-8.16 47.95-26 67-.62.7-1.24 1.4-1.88 2.12-15.55 16.69-38.69 26.5-61.12 28.88-3 .07-6 .06-9 0-1.19-27.16-1.19-27.16-1-38 .93-.09 1.86-.17 2.82-.26 17.18-1.89 32.86-8.16 44.18-21.74 8.89-11.53 11.63-23.8 14-38" />
                <path fill="#0b6ada" d="M105.093 18c2.56 2.56 3.55 5.21 5.06 8.5 6.83 14.13 18.32 24.01 32.94 29.5 6.78 2.25 12.79 3.2 20 4v38c-21.94 0-39.43-6.88-58-18-.9-.51-1.81-1.01-2.74-1.53-2.38-1.55-3.9-3.1-5.7-5.28-2.23-2.67-4.49-5.1-7.06-7.44-.83-.91-1.65-1.81-2.5-2.75.33-3.02 1.62-5.37 3.11-7.98 5.64-10.19 9.81-19.79 12.89-31.02.65-2 1.32-4.01 2-6" />
                <path fill="#f2a700" d="M57.093 108h42v42h-42z" />
              </g>
            </g>

            {/* White Gloves gripping book */}
            <circle cx="122" cy="242" r="15" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
            <circle cx="248" cy="242" r="15" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />
          </g>
        </g>
      </svg>
    </div>
  )
}
