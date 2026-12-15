import React from 'react'
import { AnimatedLogo, AnimatedLogoProps } from './animated-logo'
import { LogoMark, LogoAnimationMode, LogoMarkProps } from './logo-mark'

export interface LogoProps extends AnimatedLogoProps {}

export function Logo({
  className,
  markClassName,
  size = 40,
  showWordmark = true,
  animated = true,
  mode = 'loop',
  repeat = true,
  tagline,
  label = '1Grow',
}: LogoProps) {
  return (
    <AnimatedLogo
      className={className}
      markClassName={markClassName}
      size={size}
      showWordmark={showWordmark}
      animated={animated}
      mode={mode}
      repeat={repeat}
      tagline={tagline}
      label={label}
    />
  )
}

export { AnimatedLogo, LogoMark }
export type { LogoAnimationMode, LogoMarkProps, AnimatedLogoProps }
export default Logo
