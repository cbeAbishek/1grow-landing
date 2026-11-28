"use client";

import { useId } from "react";

const FAR_BUILDINGS = [
  { x: 12, w: 68, h: 74 },
  { x: 88, w: 54, h: 58 },
  { x: 356, w: 74, h: 82 },
  { x: 440, w: 64, h: 66 },
  { x: 516, w: 84, h: 92 },
  { x: 612, w: 62, h: 68 },
  { x: 688, w: 76, h: 86 },
  { x: 778, w: 60, h: 62 },
  { x: 852, w: 72, h: 78 },
  { x: 938, w: 58, h: 52 },
  { x: 1010, w: 52, h: 56 },
  { x: 1076, w: 68, h: 72 },
  { x: 1156, w: 78, h: 90 },
  { x: 1248, w: 70, h: 76 },
  { x: 1332, w: 62, h: 88 },
  { x: 1480, w: 80, h: 98 },
] as const;

const MID_BUILDINGS = [
  { x: 344, w: 72, h: 108, lit: [1, 4] },
  { x: 432, w: 66, h: 94, lit: [2] },
  { x: 520, w: 90, h: 128, lit: [0, 3, 5] },
  { x: 626, w: 68, h: 102, lit: [1] },
  { x: 714, w: 84, h: 118, lit: [0, 4] },
  { x: 814, w: 70, h: 96, lit: [2] },
  { x: 906, w: 62, h: 78, lit: [] },
  { x: 1088, w: 78, h: 104, lit: [1, 3] },
  { x: 1180, w: 88, h: 132, lit: [0, 2, 5] },
  { x: 1284, w: 74, h: 114, lit: [1, 4] },
  { x: 1368, w: 96, h: 144, lit: [0, 3] },
] as const;

const NEAR_BUILDINGS = [
  { x: 382, w: 76, h: 136 },
  { x: 478, w: 88, h: 158 },
  { x: 590, w: 80, h: 126 },
  { x: 696, w: 92, h: 148 },
  { x: 816, w: 72, h: 118 },
  { x: 1126, w: 86, h: 142 },
  { x: 1236, w: 94, h: 172 },
] as const;

const STRING_BULBS = [
  { cx: 306, cy: 230, delay: "0s" },
  { cx: 344, cy: 243, delay: "0.45s" },
  { cx: 384, cy: 250, delay: "0.9s" },
  { cx: 424, cy: 244, delay: "1.35s" },
  { cx: 460, cy: 232, delay: "1.8s" },
] as const;

/**
 * Full-bleed twilight/sunset city skyline footer illustration (decorative only).
 */
export function FooterScene() {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const skyId = `ft-sky-${uid}`;
  const sunGlowId = `ft-sunglow-${uid}`;
  const sunDiscId = `ft-sundisc-${uid}`;
  const winId = `ft-win-${uid}`;
  const catClipId = `ft-catpatch-${uid}`;

  const groundY = 346;

  return (
    <div aria-hidden="true" className="ft-scene-wrap pointer-events-none relative w-full select-none">
      <svg
        viewBox="0 0 1600 360"
        preserveAspectRatio="none"
        fill="none"
        className="ft-scene-svg"
      >
        <defs>
          <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--ft-scene-sky-top)" stopOpacity="0" />
            <stop offset="35%" stopColor="var(--ft-scene-sky-mid1)" stopOpacity="0.88" />
            <stop offset="70%" stopColor="var(--ft-scene-sky-mid2)" stopOpacity="0.96" />
            <stop offset="100%" stopColor="var(--ft-scene-sky-low)" stopOpacity="1" />
          </linearGradient>

          <radialGradient id={sunGlowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--ft-scene-sun-glow)" stopOpacity="0.58" />
            <stop offset="55%" stopColor="var(--ft-scene-sun-glow)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--ft-scene-sun-glow)" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={sunDiscId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--ft-scene-sun-a)" />
            <stop offset="100%" stopColor="var(--ft-scene-sun-b)" />
          </linearGradient>

          <linearGradient id={winId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--ft-scene-win-top)" />
            <stop offset="100%" stopColor="var(--ft-scene-win-bot)" />
          </linearGradient>

          <clipPath id={catClipId}>
            <path d="M 332 208 C 332 184, 360 174, 392 174 C 424 174, 444 188, 446 208 Z" />
          </clipPath>
        </defs>

        {/* 1. SKY & SUN RADIAL GLOW */}
        <rect x="0" y="0" width="1600" height="360" fill={`url(#${skyId})`} />
        <circle cx="1008" cy="230" r="340" fill={`url(#${sunGlowId})`} />

        {/* 2. SUN (r ≈ 21% of H = 76, centered x ≈ 63% W = 1008, y ≈ 64% H = 230) */}
        <circle cx="1008" cy="230" r="76" fill={`url(#${sunDiscId})`} />

        {/* 3. SOFT DRIFTING CLOUDS */}
        <g className="ft-scene-cloud" style={{ animationDelay: "-4s" }}>
          {/* Wide pink cloud (x ≈ 34–49% W = 544..784, y ≈ 26–42% H = 94..151) */}
          <g opacity="0.82" fill="var(--ft-scene-cloud-1)">
            <rect x="556" y="122" width="212" height="28" rx="14" />
            <circle cx="604" cy="118" r="24" />
            <circle cx="654" cy="108" r="30" />
            <circle cx="708" cy="116" r="26" />
            <circle cx="748" cy="126" r="18" />
          </g>
          {/* Small accent cloud left */}
          <g opacity="0.76" fill="var(--ft-scene-cloud-2)">
            <rect x="278" y="66" width="116" height="18" rx="9" />
            <circle cx="316" cy="64" r="16" />
            <circle cx="354" cy="66" r="14" />
          </g>
        </g>

        <g className="ft-scene-cloud" style={{ animationDelay: "-16s", animationDuration: "32s" }}>
          {/* Smaller peach cloud (x ≈ 72–84% W = 1152..1344, y ≈ 14–28% H = 50..100) */}
          <g opacity="0.88" fill="var(--ft-scene-cloud-2)">
            <rect x="1164" y="76" width="166" height="22" rx="11" />
            <circle cx="1206" cy="72" r="20" />
            <circle cx="1254" cy="62" r="26" />
            <circle cx="1300" cy="74" r="18" />
          </g>
          {/* Tiny right accent cloud */}
          <g opacity="0.75" fill="var(--ft-scene-cloud-1)">
            <rect x="1420" y="96" width="96" height="16" rx="8" />
            <circle cx="1456" cy="93" r="14" />
            <circle cx="1488" cy="96" r="11" />
          </g>
        </g>

        {/* 4A. SKYLINE — FAR LAYER */}
        <g opacity="0.8">
          {FAR_BUILDINGS.map((b, i) => {
            const topY = groundY - b.h;
            return (
              <g key={`far-${i}`}>
                <rect x={b.x} y={topY} width={b.w} height={b.h} fill="var(--ft-scene-far)" />
                <rect x={b.x + 10} y={topY + 12} width="8" height="10" rx="1.5" fill="var(--ft-scene-window-dim)" />
                <rect x={b.x + 26} y={topY + 12} width="8" height="10" rx="1.5" fill="var(--ft-scene-window-dim)" />
                {b.w > 64 && (
                  <rect x={b.x + 42} y={topY + 12} width="8" height="10" rx="1.5" fill="var(--ft-scene-window-dim)" />
                )}
              </g>
            );
          })}
        </g>

        {/* 4B. SKYLINE — MID LAYER */}
        <g>
          {MID_BUILDINGS.map((b, i) => {
            const topY = groundY - b.h;
            return (
              <g key={`mid-${i}`}>
                <rect x={b.x} y={topY} width={b.w} height={b.h} fill="var(--ft-scene-mid)" />
                {[0, 1, 2].map((row) =>
                  [0, 1].map((col) => {
                    const idx = row * 2 + col;
                    const litList: readonly number[] = b.lit;
                    const isLit = litList.includes(idx);
                    const wx = b.x + 14 + col * 24;
                    const wy = topY + 14 + row * 22;
                    if (wy + 12 >= groundY - 8 || wx + 10 >= b.x + b.w - 6) return null;
                    return (
                      <rect
                        key={idx}
                        x={wx}
                        y={wy}
                        width="10"
                        height="12"
                        rx="2"
                        fill={isLit ? "var(--ft-scene-window-lit)" : "var(--ft-scene-window-dim)"}
                        opacity={isLit ? 0.92 : 0.42}
                      />
                    );
                  })
                )}
              </g>
            );
          })}
        </g>

        {/* 4C. SKYLINE — NEAR LAYER with 2x2 lit window clusters */}
        <g>
          {NEAR_BUILDINGS.map((b, i) => {
            const topY = groundY - b.h;
            return (
              <g key={`near-${i}`}>
                <rect x={b.x} y={topY} width={b.w} height={b.h} fill="var(--ft-scene-near)" />
                {[0, 1, 2].map((grp) => {
                  const gx = b.x + 14 + (grp % 2) * 32;
                  const gy = topY + 16 + Math.floor(grp / 2) * 34;
                  if (gx + 22 > b.x + b.w - 6 || gy + 24 > groundY - 10) return null;
                  return (
                    <g key={grp} fill="var(--ft-scene-window-lit)">
                      <rect x={gx} y={gy} width="8" height="9" rx="1.5" />
                      <rect x={gx + 11} y={gy} width="8" height="9" rx="1.5" />
                      <rect x={gx} y={gy + 12} width="8" height="9" rx="1.5" />
                      <rect x={gx + 11} y={gy + 12} width="8" height="9" rx="1.5" />
                    </g>
                  );
                })}
              </g>
            );
          })}
        </g>

        {/* 5. RIGHT LANDMARK: Building with water tank on 4 legs & 2 thin '+' antennas + neighboring building */}
        <g>
          {/* Antennas on roof */}
          <g stroke="var(--ft-scene-ground)" strokeWidth="2.5" strokeLinecap="round">
            <line x1="1384" y1="158" x2="1384" y2="122" />
            <line x1="1374" y1="134" x2="1394" y2="134" />
            <line x1="1410" y1="158" x2="1410" y2="130" />
            <line x1="1402" y1="140" x2="1418" y2="140" />
          </g>

          {/* 4 legs & water tank */}
          <g stroke="var(--ft-scene-ground)" strokeWidth="2.5" strokeLinecap="round">
            <line x1="1442" y1="128" x2="1436" y2="158" />
            <line x1="1454" y1="128" x2="1452" y2="158" />
            <line x1="1470" y1="128" x2="1472" y2="158" />
            <line x1="1482" y1="128" x2="1488" y2="158" />
          </g>
          <rect x="1436" y="88" width="52" height="42" rx="10" fill="var(--ft-scene-near)" />
          <path d="M 1432 90 L 1462 72 L 1492 90 Z" fill="var(--ft-scene-ground)" />

          {/* Main tall right landmark building */}
          <rect x="1352" y="158" width="144" height="188" fill="var(--ft-scene-near)" />
          <rect x="1348" y="154" width="152" height="10" rx="4" fill="var(--ft-scene-ledge)" />
          {/* Windows */}
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2].map((col) => {
              const lit = (row + col) % 2 === 0;
              return (
                <rect
                  key={`rl-${row}-${col}`}
                  x={1372 + col * 38}
                  y={182 + row * 34}
                  width="18"
                  height="20"
                  rx="3"
                  fill={lit ? "var(--ft-scene-window-lit)" : "var(--ft-scene-window-dim)"}
                  opacity={lit ? 0.95 : 0.35}
                />
              );
            })
          )}

          {/* Lower neighboring building (x ≈ 1496..1586) */}
          <rect x="1496" y="218" width="90" height="128" fill="var(--ft-scene-house)" />
          <rect x="1512" y="238" width="16" height="18" rx="3" fill="var(--ft-scene-window-lit)" />
          <rect x="1544" y="238" width="16" height="18" rx="3" fill="var(--ft-scene-window-lit)" />
          <rect x="1512" y="272" width="16" height="18" rx="3" fill="var(--ft-scene-window-dim)" opacity="0.4" />
          <rect x="1544" y="272" width="16" height="18" rx="3" fill="var(--ft-scene-window-lit)" />
        </g>

        {/* 6. LEFT ROOFTOP HOUSE (x 0–32% W = 0..512, y ≈ 58% H = 208 down to bottom) */}
        <g>
          {/* Facade */}
          <rect x="0" y="218" width="504" height="132" fill="var(--ft-scene-house)" />
          {/* Parapet/ledge band on top (~9% H = 32px, overhanging slightly to x=518) */}
          <rect x="-8" y="206" width="526" height="32" rx="10" fill="var(--ft-scene-ledge)" />

          {/* Second smaller dark window */}
          <rect x="74" y="256" width="84" height="72" rx="10" fill="var(--ft-scene-ground)" />
          <rect x="82" y="264" width="68" height="56" rx="6" fill="var(--ft-scene-near)" opacity="0.45" />

          {/* Large glowing window (12% W = 192, 34% H = 122) */}
          <rect x="206" y="246" width="192" height="104" rx="12" fill="var(--ft-scene-ground)" />
          <g className="ft-scene-win-glow">
            <rect x="214" y="254" width="176" height="90" rx="8" fill={`url(#${winId})`} />
            {/* Floor lamp silhouette */}
            <rect x="248" y="286" width="4" height="58" fill="var(--ft-scene-ground)" opacity="0.65" />
            <path d="M 234 286 L 266 286 L 258 264 L 242 264 Z" fill="var(--ft-scene-lamp)" />
            {/* Cozy armchair silhouette */}
            <path
              d="M 284 344 L 284 314 C 284 304, 294 298, 308 298 L 328 298 C 342 298, 352 304, 352 314 L 352 344 Z"
              fill="var(--ft-scene-armchair)"
            />
            <rect x="276" y="318" width="14" height="26" rx="6" fill="var(--ft-scene-armchair)" />
            <rect x="346" y="318" width="14" height="26" rx="6" fill="var(--ft-scene-armchair)" />
          </g>
        </g>

        {/* 7. SLEEPING CALICO CAT on left parapet (x ≈ 20–29% W = 320..464) */}
        <g>
          {/* Tail */}
          <path
            d="M 434 204 C 460 204, 468 190, 456 184"
            stroke="var(--ft-scene-cat-white)"
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 448 201 C 460 198, 466 190, 456 184"
            stroke="var(--ft-scene-cat-orange)"
            strokeWidth="12"
            strokeLinecap="round"
            fill="none"
          />
          {/* Body */}
          <path
            d="M 332 208 C 332 184, 360 174, 392 174 C 424 174, 444 188, 446 208 Z"
            fill="var(--ft-scene-cat-white)"
          />
          {/* Patches clipped to body */}
          <g clipPath={`url(#${catClipId})`}>
            <ellipse cx="386" cy="182" rx="28" ry="18" fill="var(--ft-scene-cat-black)" />
            <ellipse cx="430" cy="192" rx="18" ry="16" fill="var(--ft-scene-cat-orange)" />
          </g>
          {/* Head */}
          <circle cx="348" cy="192" r="18" fill="var(--ft-scene-cat-white)" />
          {/* Ears */}
          <path d="M 332 184 L 336 168 L 348 178 Z" fill="var(--ft-scene-cat-black)" />
          <path d="M 348 178 L 358 168 L 364 184 Z" fill="var(--ft-scene-cat-white)" />
          {/* Closed eyes & pink nose */}
          <path
            d="M 338 192 Q 342 195 346 192 M 350 192 Q 354 195 358 192"
            stroke="var(--ft-scene-cat-black)"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="348" cy="197" r="2" fill="var(--ft-scene-cat-pink)" />

          {/* Rising animated "z z Z" */}
          <text
            x="362"
            y="164"
            fontSize="14"
            fontWeight="800"
            fill="var(--ft-scene-zzz)"
            className="ft-scene-zzz"
            style={{ animationDelay: "0s" }}
          >
            z
          </text>
          <text
            x="376"
            y="148"
            fontSize="18"
            fontWeight="800"
            fill="var(--ft-scene-zzz)"
            className="ft-scene-zzz"
            style={{ animationDelay: "0.7s" }}
          >
            z
          </text>
          <text
            x="394"
            y="128"
            fontSize="24"
            fontWeight="800"
            fill="var(--ft-scene-zzz)"
            className="ft-scene-zzz"
            style={{ animationDelay: "1.4s" }}
          >
            Z
          </text>
        </g>

        {/* 8. STRING LIGHTS (x ≈ 18% W = 288 swinging down to 29% W = 464) */}
        <g>
          <path
            d="M 288 220 Q 380 264 472 222"
            stroke="var(--ft-scene-ground)"
            strokeWidth="2.5"
            fill="none"
          />
          {STRING_BULBS.map((bulb, idx) => (
            <g
              key={idx}
              className="ft-scene-bulb"
              style={{ animationDelay: bulb.delay }}
            >
              <circle
                cx={bulb.cx}
                cy={bulb.cy}
                r="14"
                fill="var(--ft-scene-string-light)"
                opacity="0.3"
              />
              <circle
                cx={bulb.cx}
                cy={bulb.cy}
                r="7"
                fill="var(--ft-scene-string-light)"
              />
            </g>
          ))}
        </g>

        {/* 9. PLANTS (left roof bush rising above parapet + corners + shrub) */}
        <g>
          {/* Left rooftop bush (x 0–19% W = 0..304) */}
          <path d="M 32 212 C 18 168, 42 132, 68 156 C 84 170, 74 202, 54 212 Z" fill="var(--ft-scene-plant-3)" />
          <path d="M 78 210 C 66 156, 102 118, 128 148 C 146 168, 128 200, 100 212 Z" fill="var(--ft-scene-plant-2)" />
          <path d="M 122 212 C 132 162, 174 134, 194 164 C 210 186, 178 208, 148 214 Z" fill="var(--ft-scene-plant-1)" />
          <path d="M 180 212 C 194 176, 236 164, 248 188 C 256 204, 224 214, 196 214 Z" fill="var(--ft-scene-plant-2)" />
          <ellipse cx="116" cy="206" rx="92" ry="18" fill="var(--ft-scene-plant-3)" />
          {/* Hanging vine leaf over parapet edge */}
          <path d="M 244 212 Q 262 238 250 264" stroke="var(--ft-scene-plant-3)" strokeWidth="3" fill="none" strokeLinecap="round" />
          <ellipse cx="256" cy="242" rx="10" ry="6" transform="rotate(24 256 242)" fill="var(--ft-scene-plant-1)" />
          <ellipse cx="248" cy="264" rx="9" ry="5" transform="rotate(-18 248 264)" fill="var(--ft-scene-plant-2)" />

          {/* Small shrub bottom-center-left (x ≈ 27–37% W = 432..592) */}
          <g fill="var(--ft-scene-plant-3)">
            <circle cx="470" cy="342" r="24" />
            <circle cx="508" cy="336" r="28" fill="var(--ft-scene-plant-2)" />
            <circle cx="546" cy="342" r="22" />
          </g>

          {/* Foreground dark leaves bottom-left (x 0–6% W = 0..96) */}
          <g fill="var(--ft-scene-plant-3)">
            <path d="M 0 350 C 18 310, 48 298, 56 322 C 62 338, 34 352, 8 352 Z" />
            <path d="M 28 352 C 52 322, 82 322, 88 338 C 92 350, 62 354, 34 354 Z" fill="var(--ft-scene-plant-2)" />
          </g>

          {/* Foreground dark leaves bottom-right (x 94–100% W = 1504..1600) */}
          <g fill="var(--ft-scene-plant-3)">
            <path d="M 1600 350 C 1582 308, 1552 296, 1544 322 C 1538 338, 1566 352, 1592 352 Z" />
            <path d="M 1572 352 C 1546 320, 1516 322, 1510 338 C 1506 350, 1536 354, 1566 354 Z" fill="var(--ft-scene-plant-2)" />
          </g>
        </g>

        {/* 10. GROUND BAND (4% H = 14px) */}
        <rect x="0" y="346" width="1600" height="14" fill="var(--ft-scene-ground)" />
      </svg>
    </div>
  );
}
