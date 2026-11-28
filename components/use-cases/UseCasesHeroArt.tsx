"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { GraduationCap, Package, CalendarDays, type LucideIcon } from "lucide-react";
import { USE_CASES_ASSETS } from "@/data/useCases";

interface SignSpec {
  id: string;
  line1: string;
  line2: string;
  Icon: LucideIcon;
  accent: string;
  badgeBg: string;
  borderColor: string;
  desktopPos: string;
  mobilePos: string;
  floatDelay: number;
}

const SIGNS: SignSpec[] = [
  {
    id: "training",
    line1: "Training",
    line2: "Management",
    Icon: GraduationCap,
    accent: "#FF5A1F",
    badgeBg: "#FFE3D3",
    borderColor: "#FFB68F",
    desktopPos: "left-[28%] top-[24%]",
    mobilePos: "left-[6%] bottom-[22%]",
    floatDelay: 0,
  },
  {
    id: "rental",
    line1: "Rental",
    line2: "Management",
    Icon: Package,
    accent: "#7C3AED",
    badgeBg: "#EBDDFF",
    borderColor: "#C7B0FF",
    desktopPos: "left-[50%] top-[18%]",
    mobilePos: "left-[29%] bottom-[41%]",
    floatDelay: 0.65,
  },
  {
    id: "event",
    line1: "Event",
    line2: "Management",
    Icon: CalendarDays,
    accent: "#D61F69",
    badgeBg: "#FFD6EA",
    borderColor: "#F5A6CC",
    desktopPos: "left-[72%] top-[23%]",
    mobilePos: "left-[51%] bottom-[60%]",
    floatDelay: 1.3,
  },
];

interface BuildingSpec {
  left: string;
  width: string;
  height: string;
  color: string;
  windows: number;
}

const BUILDINGS: BuildingSpec[] = [
  { left: "11%", width: "6.5%", height: "35%", color: "#F2D3D2", windows: 3 },
  { left: "18.2%", width: "5.2%", height: "27%", color: "#EBCFD8", windows: 2 },
  { left: "38%", width: "6.8%", height: "39%", color: "#E6D1E4", windows: 3 },
  { left: "45.5%", width: "5.4%", height: "28%", color: "#F2D3D2", windows: 2 },
  { left: "62%", width: "6.2%", height: "36%", color: "#EBCFD8", windows: 3 },
  { left: "69%", width: "5.5%", height: "26%", color: "#E6D1E4", windows: 2 },
  { left: "87%", width: "7.2%", height: "34%", color: "#F2D3D2", windows: 3 },
];

function GlossySignCard({
  sign,
  index,
  mobile = false,
  reducedMotion,
}: {
  sign: SignSpec;
  index: number;
  mobile?: boolean;
  reducedMotion: boolean;
}) {
  const Icon = sign.Icon;

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reducedMotion ? 0 : 0.45,
        delay: reducedMotion ? 0 : index * 0.15,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`absolute z-20 ${mobile ? sign.mobilePos : sign.desktopPos} ${
        mobile ? "w-[46cqw]" : "w-[17.5cqw]"
      }`}
    >
      <motion.div
        animate={
          reducedMotion
            ? undefined
            : {
                y: [-3, 3, -3],
              }
        }
        transition={
          reducedMotion
            ? undefined
            : {
                duration: 5,
                delay: sign.floatDelay,
                repeat: Infinity,
                ease: "easeInOut",
              }
        }
        className="relative flex flex-col items-center"
      >
        <div
          data-sign-card="true"
          className="relative w-full overflow-hidden rounded-[max(14px,1.5cqw)] border-[1.5px] px-[max(10px,1.1cqw)] py-[max(9px,0.95cqw)]"
          style={{
            background: "linear-gradient(155deg, #FFFFFF 0%, #FFF7F0 100%)",
            borderColor: sign.borderColor,
            transform: mobile
              ? "perspective(700px) rotateY(-12deg) rotateX(3deg) rotateZ(-4deg)"
              : "perspective(900px) rotateY(-16deg) rotateX(4deg) rotateZ(-6deg)",
            boxShadow:
              "4px 6px 0px rgba(215, 185, 175, 0.52), 0 14px 26px -14px rgba(30, 35, 56, 0.22)",
          }}
        >
          {/* Specular top gloss streak */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[42%]"
            style={{
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.85) 0%, rgba(255,255,255,0) 100%)",
            }}
          />

          <div className="relative z-10 flex items-center gap-[max(8px,0.9cqw)]">
            <span
              className="flex shrink-0 items-center justify-center rounded-[max(10px,1.1cqw)]"
              style={{
                width: mobile ? "8.5cqw" : "3.3cqw",
                height: mobile ? "8.5cqw" : "3.3cqw",
                minWidth: mobile ? "30px" : "28px",
                minHeight: mobile ? "30px" : "28px",
                backgroundColor: sign.badgeBg,
                color: sign.accent,
              }}
            >
              <Icon
                className={mobile ? "w-[4.6cqw] h-[4.6cqw]" : "w-[1.8cqw] h-[1.8cqw]"}
                style={{ minWidth: "15px", minHeight: "15px" }}
                strokeWidth={2.2}
                aria-hidden="true"
              />
            </span>

            <span
              className={`font-extrabold leading-[1.12] tracking-[-0.02em] text-[#1E2338] ${
                mobile
                  ? "text-[max(12px,3.6cqw)]"
                  : "text-[clamp(11px,1.35cqw,17px)]"
              }`}
            >
              <span className="block">{sign.line1}</span>
              <span className="block">{sign.line2}</span>
            </span>
          </div>
        </div>

        {/* Support post linking sign into the viaduct */}
        <div
          className="-mt-1 h-[max(14px,3.2cqw)] w-[max(5px,0.75cqw)] rounded-b-full"
          style={{
            background: "linear-gradient(180deg, #9F96B8 0%, #8E84A8 100%)",
          }}
        />
      </motion.div>
    </motion.div>
  );
}

function BushCluster({
  className,
}: {
  className: string;
}) {
  return (
    <svg
      viewBox="0 0 180 78"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="42" cy="52" r="26" fill="#3E8A2A" />
      <circle cx="136" cy="52" r="24" fill="#3E8A2A" />
      <circle cx="88" cy="40" r="34" fill="#5A9E2F" />
      <circle cx="56" cy="46" r="25" fill="#7DB83E" />
      <circle cx="118" cy="48" r="24" fill="#7DB83E" />
      <ellipse cx="78" cy="24" rx="14" ry="8" fill="#A5D65A" opacity="0.7" />
      <ellipse cx="48" cy="36" rx="9" ry="5" fill="#A5D65A" opacity="0.6" />
      <rect x="0" y="54" width="180" height="24" fill="#5A9E2F" />
    </svg>
  );
}

/**
 * Hero artwork for the Use Cases page. Uses custom raster/vector artwork when
 * configured in USE_CASES_ASSETS.heroSrc, falling back to a responsive CSS
 * container scene matching the architectural viaduct + 3D angled glossy signs.
 */
export function UseCasesHeroArt() {
  const reducedMotion = Boolean(useReducedMotion());

  if (USE_CASES_ASSETS.heroSrc) {
    return (
      <div
        aria-hidden="true"
        className="uc-hero-art-container relative w-full h-full select-none pointer-events-none"
      >
        <Image
          src={USE_CASES_ASSETS.heroSrc}
          alt=""
          width={1180}
          height={319}
          className="w-full h-full object-contain object-right-bottom"
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="uc-hero-art-container relative w-full h-full overflow-hidden select-none pointer-events-none"
    >
      {/* Desktop & tablet composition (>= 640px) */}
      <div className="hidden sm:block relative w-full h-full">
        {/* Layer 1: Soft pastel city skyline */}
        {BUILDINGS.map((b, idx) => (
          <div
            key={idx}
            className="absolute bottom-[20%] rounded-t-[max(6px,0.7cqw)]"
            style={{
              left: b.left,
              width: b.width,
              height: b.height,
              backgroundColor: b.color,
            }}
          >
            <div className="grid grid-cols-2 gap-[max(3px,0.45cqw)] p-[max(5px,0.7cqw)] opacity-55">
              {Array.from({ length: b.windows * 2 }).map((_, wIdx) => (
                <span
                  key={wIdx}
                  className="block h-[max(4px,0.55cqw)] rounded-[2px] bg-[#FFF5EF]"
                />
              ))}
            </div>
          </div>
        ))}

        {/* Layer 2: Sun */}
        <div
          className="uc-sun-glow absolute left-[22%] top-[7%] w-[13cqw] h-[13cqw] rounded-full"
          style={{
            background: "radial-gradient(circle at 38% 35%, #FFE8A3 0%, #FFE08A 48%, #FFC94D 100%)",
            boxShadow: "0 0 0 1.4cqw rgba(255, 224, 138, 0.28)",
          }}
        />

        {/* Layer 3: Soft peach sine-wave hills */}
        <svg
          viewBox="0 0 1180 320"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full"
        >
          <path
            d="M0 245 C 120 190, 260 205, 410 238 C 560 270, 720 175, 890 198 C 1030 218, 1120 185, 1180 175 L 1180 320 L 0 320 Z"
            fill="#FBE3D2"
          />
          <path
            d="M0 282 C 130 245, 235 280, 390 276 C 570 270, 710 232, 910 256 C 1045 272, 1125 250, 1180 242 L 1180 320 L 0 320 Z"
            fill="#FDEEE3"
          />
        </svg>

        {/* Layer 4: Elevated curved viaduct road + pillars + blue-teal railings */}
        <svg
          viewBox="0 0 1180 320"
          preserveAspectRatio="none"
          className="absolute inset-0 z-10 w-full h-full"
        >
          {/* Tapered viaduct pillars */}
          <path d="M295 235 L335 235 L328 308 L302 308 Z" fill="#8E84A8" />
          <path d="M595 224 L635 224 L628 306 L602 306 Z" fill="#8E84A8" />
          <path d="M900 220 L940 220 L933 306 L907 306 Z" fill="#8E84A8" />
          <path d="M300 235 L312 235 L310 308 L304 308 Z" fill="#A59CC0" opacity="0.55" />
          <path d="M600 224 L612 224 L610 306 L604 306 Z" fill="#A59CC0" opacity="0.55" />
          <path d="M905 220 L917 220 L915 306 L909 306 Z" fill="#A59CC0" opacity="0.55" />

          {/* Road deck (~16% of container height) */}
          <path
            d="M35 224 C 310 248, 690 198, 1180 226 L 1180 264 C 690 238, 310 286, 35 262 Z"
            fill="#8E84A8"
          />
          <path
            d="M35 210 C 310 234, 690 184, 1180 212 L 1180 246 C 690 218, 310 268, 35 244 Z"
            fill="#CFC9DC"
          />
          {/* Dashed center lane markings */}
          <path
            d="M65 226 C 325 248, 695 200, 1170 228"
            stroke="#FFFDF9"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeDasharray="16 14"
            fill="none"
          />

          {/* Blue-teal 2-tube railing along front deck edge */}
          <path
            d="M35 232 C 310 256, 690 206, 1180 234"
            stroke="#4C9FD6"
            strokeWidth="4.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M35 244 C 310 268, 690 218, 1180 246"
            stroke="#2B7BB9"
            strokeWidth="3.2"
            strokeLinecap="round"
            fill="none"
          />
        </svg>

        {/* Layer 5: 3 Glossy 3D angled signs */}
        {SIGNS.map((sign, index) => (
          <GlossySignCard
            key={sign.id}
            sign={sign}
            index={index}
            reducedMotion={reducedMotion}
          />
        ))}

        {/* Layer 6: Overlapping green bushes at left, middle, right */}
        <BushCluster className="absolute z-30 left-[14%] bottom-0 w-[13cqw] h-auto" />
        <BushCluster className="absolute z-30 left-[47%] bottom-0 w-[12cqw] h-auto" />
        <BushCluster className="absolute z-30 right-[2%] bottom-0 w-[14cqw] h-auto" />
      </div>

      {/* Mobile staircase composition (< 640px) */}
      <div className="block sm:hidden relative w-full h-full">
        {/* Sun */}
        <div
          className="uc-sun-glow absolute left-[10%] top-[8%] w-[16cqw] h-[16cqw] rounded-full"
          style={{
            background: "radial-gradient(circle at 38% 35%, #FFE8A3 0%, #FFE08A 48%, #FFC94D 100%)",
          }}
        />

        {/* Soft hill + curved road base */}
        <svg
          viewBox="0 0 400 320"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full"
        >
          <path
            d="M0 245 C 100 200, 230 225, 400 185 L 400 320 L 0 320 Z"
            fill="#FBE3D2"
          />
          <path
            d="M0 278 C 120 250, 260 270, 400 244 L 400 320 L 0 320 Z"
            fill="#FDEEE3"
          />
          <path
            d="M0 264 C 130 244, 270 212, 400 224 L 400 246 C 270 234, 130 266, 0 286 Z"
            fill="#CFC9DC"
          />
          <path
            d="M0 278 C 130 258, 270 226, 400 238"
            stroke="#4C9FD6"
            strokeWidth="3.5"
            fill="none"
          />
          <path
            d="M0 286 C 130 266, 270 234, 400 246"
            stroke="#2B7BB9"
            strokeWidth="2.5"
            fill="none"
          />
        </svg>

        {/* Ascending diagonal staircase signs (~46cqw wide) */}
        {SIGNS.map((sign, index) => (
          <GlossySignCard
            key={sign.id}
            sign={sign}
            index={index}
            mobile
            reducedMotion={reducedMotion}
          />
        ))}

        {/* Foreground bushes */}
        <BushCluster className="absolute z-30 left-[4%] bottom-0 w-[26cqw] h-auto" />
        <BushCluster className="absolute z-30 right-[4%] bottom-0 w-[28cqw] h-auto" />
      </div>
    </div>
  );
}
