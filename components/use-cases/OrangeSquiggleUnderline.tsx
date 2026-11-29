"use client";

import { motion, useReducedMotion } from "framer-motion";

/**
 * Hand-drawn wavy orange underline helper matching the landing/pricing squiggle.
 */
export function OrangeSquiggleUnderline({
  className = "pointer-events-none absolute -bottom-1 left-0 h-[12px] w-full text-[#FF5A1F]",
}: {
  className?: string;
}) {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 18"
      fill="none"
      preserveAspectRatio="none"
      className={className}
    >
      <motion.path
        d="M3 10.5C34 4.2 66 14 100 8.2C134 2.6 170 13.5 217 6.5"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 0.75, delay: 0.28, ease: [0.22, 1, 0.36, 1] }
        }
      />
    </svg>
  );
}
