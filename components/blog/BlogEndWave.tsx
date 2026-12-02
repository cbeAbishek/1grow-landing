import React from 'react'

// Same S-curve geometry family as the landing page's ReferenceWave
const PATH_BACK =
  'M0,35 C70,19 130,10 192,10 C340,10 500,64 663,84 C760,96 820,98 875,97 C1010,94 1100,60 1193,46 C1280,33 1370,14 1440,9 L1440,200 L0,200 Z'

const PATH_MID =
  'M0,84 C80,66 170,53 252,53 C380,53 480,70 597,80 C680,88 730,112 796,112 C900,112 1020,116 1127,108 C1240,100 1340,72 1440,55 L1440,200 L0,200 Z'

const PATH_FRONT =
  'M0,127 C110,103 230,77 345,77 C470,77 560,90 663,95 C760,100 830,130 928,130 C1020,130 1100,124 1193,119 C1290,114 1370,98 1440,86 L1440,200 L0,200 Z'

export function BlogEndWave() {
  return (
    <div
      aria-hidden="true"
      style={{ height: 'var(--wave-h, clamp(96px, 14vw, 260px))' }}
      className="relative left-0 right-0 w-full overflow-hidden leading-none pointer-events-none select-none z-10 -mb-[1px]"
    >
      <svg
        viewBox="0 0 1440 200"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
        className="w-full h-full block"
        shapeRendering="geometricPrecision"
      >
        <path d={PATH_BACK} fill="var(--bl-wave-1, #e9e0fc)" />
        <path d={PATH_MID} fill="var(--bl-wave-2, #dccffa)" />
        <path d={PATH_FRONT} fill="var(--footer-bg, #ffd3c4)" />
      </svg>
    </div>
  )
}
