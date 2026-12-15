import React from 'react'
import { cn } from '@/lib/utils'

export type LogoAnimationMode = 'loop' | 'once' | 'loader' | 'static' | 'hover'

export interface LogoMarkProps {
  className?: string
  style?: React.CSSProperties
  size?: number | string
  animated?: boolean
  mode?: LogoAnimationMode
  repeat?: boolean
  label?: string
}

/** Official 1Grow Logo Mark Geometry (viewBox: 0 0 163.093 150) */
export const LOGO_RED_PATH =
  'M61.093 0h38c-1.95 25.36-8.16 47.95-26 67-.62.7-1.24 1.4-1.88 2.12-15.55 16.69-38.69 26.5-61.12 28.88-3 .07-6 .06-9 0-1.19-27.16-1.19-27.16-1-38 .93-.09 1.86-.17 2.82-.26 17.18-1.89 32.86-8.16 44.18-21.74 8.89-11.53 11.63-23.8 14-38'

export const LOGO_BLUE_PATH =
  'M105.093 18c2.56 2.56 3.55 5.21 5.06 8.5 6.83 14.13 18.32 24.01 32.94 29.5 6.78 2.25 12.79 3.2 20 4v38c-21.94 0-39.43-6.88-58-18-.9-.51-1.81-1.01-2.74-1.53-2.38-1.55-3.9-3.1-5.7-5.28-2.23-2.67-4.49-5.1-7.06-7.44-.83-.91-1.65-1.81-2.5-2.75.33-3.02 1.62-5.37 3.11-7.98 5.64-10.19 9.81-19.79 12.89-31.02.65-2 1.32-4.01 2-6'

export const LOGO_YELLOW_PATH = 'M57.093 108h42v42h-42z'

export const LogoMark: React.FC<LogoMarkProps> = ({
  className,
  style,
  size,
  animated = true,
  mode = 'loop',
  repeat = true,
  label = '1Grow',
}) => {
  // Determine effective mode
  let effectiveMode: LogoAnimationMode = mode
  if (!animated) {
    effectiveMode = 'static'
  } else if (!repeat && mode === 'loop') {
    effectiveMode = 'once'
  }

  // Animation classes for each piece
  let redClass = ''
  let blueClass = ''
  let yellowClass = ''

  switch (effectiveMode) {
    case 'loop':
      redClass = 'animate-logo-red'
      blueClass = 'animate-logo-blue'
      yellowClass = 'animate-logo-yellow'
      break
    case 'once':
      redClass = 'animate-logo-red-once'
      blueClass = 'animate-logo-blue-once'
      yellowClass = 'animate-logo-yellow-once'
      break
    case 'loader':
      redClass = 'animate-logo-red-loader'
      blueClass = 'animate-logo-blue-loader'
      yellowClass = 'animate-logo-yellow-loader'
      break
    case 'hover':
      redClass = 'animate-logo-red-hover'
      blueClass = 'animate-logo-blue-hover'
      yellowClass = 'animate-logo-yellow-hover'
      break
    case 'static':
    default:
      redClass = 'animate-logo-static'
      blueClass = 'animate-logo-static'
      yellowClass = 'animate-logo-static'
      break
  }

  // Dimensions
  const widthStyle: React.CSSProperties = {}
  if (typeof size === 'number') {
    widthStyle.height = `${size}px`
    widthStyle.width = `${Math.round(size * (163.093 / 150) * 10) / 10}px`
  } else if (typeof size === 'string') {
    widthStyle.height = size
    widthStyle.width = 'auto'
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 163.093 150"
      role="img"
      aria-label={label}
      style={{ ...widthStyle, ...style }}
      className={cn(
        'shrink-0 select-none overflow-visible',
        !size && !className && 'h-10 w-auto',
        className
      )}
    >
      <path
        data-logo-part="red"
        className={redClass}
        fill="#f30928"
        d={LOGO_RED_PATH}
      />
      <path
        data-logo-part="blue"
        className={blueClass}
        fill="#0b6ada"
        d={LOGO_BLUE_PATH}
      />
      <path
        data-logo-part="yellow"
        className={yellowClass}
        fill="#f2a700"
        d={LOGO_YELLOW_PATH}
      />
    </svg>
  )
}

export default LogoMark
