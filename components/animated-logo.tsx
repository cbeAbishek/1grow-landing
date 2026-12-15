import React from 'react'
import { cn } from '@/lib/utils'
import { LogoMark, LogoAnimationMode } from './logo-mark'

export interface AnimatedLogoProps {
  className?: string
  markClassName?: string
  size?: number | string
  showWordmark?: boolean
  animated?: boolean
  mode?: LogoAnimationMode
  repeat?: boolean
  tagline?: string
  label?: string
}

export function AnimatedLogo({
  className,
  markClassName,
  size = 40,
  showWordmark = true,
  animated = true,
  mode = 'loop',
  repeat = true,
  tagline,
  label = '1Grow',
}: AnimatedLogoProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2.5 sm:gap-3 select-none',
        mode === 'hover' && 'logo-animate-on-hover',
        className
      )}
    >
      <LogoMark
        size={size}
        animated={animated}
        mode={mode}
        repeat={repeat}
        label={label}
        className={markClassName}
      />
      {showWordmark && (
        <span className="flex flex-col text-left">
          <span className="font-heading text-xl font-bold tracking-tight text-[var(--heading,#1a1820)] dark:text-white leading-tight">
            1<span className="text-gradient">Grow</span>
          </span>
          {tagline && (
            <span className="text-[10px] font-medium tracking-wider text-[var(--ink-2,#5a5360)] dark:text-zinc-400 -mt-0.5 leading-none">
              {tagline}
            </span>
          )}
        </span>
      )}
    </span>
  )
}

export default AnimatedLogo
