import React from 'react'
import { AnimatedLogo } from '@/components/logo'
import { cn } from '@/lib/utils'

export interface LoadingStateProps {
  className?: string
  size?: number | string
  showWordmark?: boolean
  tagline?: string
  label?: string
}

export function LoadingState({
  className,
  size = 44,
  showWordmark = true,
  tagline,
  label = 'Loading...',
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={cn(
        'flex flex-col items-center justify-center p-8 text-center select-none',
        className
      )}
    >
      <AnimatedLogo
        size={size}
        mode="loader"
        showWordmark={showWordmark}
        tagline={tagline}
        label={label}
      />
      <span className="sr-only">{label}</span>
    </div>
  )
}

export default LoadingState
