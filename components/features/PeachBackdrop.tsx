/**
 * Decorative soft peach background waves matching the /use-cases page.
 */
export function PeachBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* 1) Large soft hill behind hero art on the right */}
      <svg
        viewBox="0 0 920 420"
        preserveAspectRatio="none"
        className="absolute right-0 top-0 h-[360px] w-[72vw] max-w-[920px] xl:h-[420px]"
      >
        <path
          d="M120 0 H920 V380 C760 410, 560 320, 390 350 C220 380, 120 280, 70 180 C30 100, 50 35, 120 0 Z"
          fill="#FFE5D6"
          fillOpacity="0.7"
        />
      </svg>

      {/* 2) Soft wave at far left of hero bottom */}
      <svg
        viewBox="0 0 640 220"
        preserveAspectRatio="none"
        className="absolute left-0 top-[210px] h-[190px] w-[52vw] max-w-[640px] xl:top-[240px]"
      >
        <path
          d="M0 48 C130 10, 250 110, 390 88 C500 72, 575 130, 640 220 H0 Z"
          fill="#FFEFE6"
        />
      </svg>

      {/* 3) Soft wave along the bottom of the page */}
      <svg
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-[180px] w-full xl:h-[220px]"
      >
        <path
          d="M0 118 C260 40, 520 165, 810 102 C1060 48, 1270 115, 1440 72 V220 H0 Z"
          fill="#FFE5D6"
          fillOpacity="0.7"
        />
        <path
          d="M0 156 C300 108, 620 198, 960 144 C1180 110, 1340 148, 1440 132 V220 H0 Z"
          fill="#FFEFE6"
        />
      </svg>
    </div>
  );
}
