"use client";

import {
  motion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  Calendar,
  Check,
  GraduationCap,
  Package,
  TrendingUp,
} from "lucide-react";

interface FloatingModulesProps {
  progress: MotionValue<number>;
  fadeWindow: readonly [number, number];
  driftYPx: number;
  shouldReduceMotion: boolean;
}

const LEFT_CARDS = [
  {
    id: "training",
    title: "Training",
    sub: "Classes, Batches, Attendance & more",
    icon: GraduationCap,
    rotate: -12,
    positionClass: "top-6 left-0 xl:left-1",
    floatDelay: 0,
    floatDuration: 6.4,
  },
  {
    id: "events",
    title: "Events",
    sub: "Enquiries, Planning, Teams & Billing",
    icon: Calendar,
    rotate: -4,
    positionClass: "top-[40%] left-0",
    floatDelay: 0.9,
    floatDuration: 7.2,
  },
  {
    id: "rental",
    title: "Rental",
    sub: "Inventory, Bookings, Dispatch & Return",
    icon: Package,
    rotate: 8,
    positionClass: "bottom-10 left-0 xl:left-1",
    floatDelay: 1.6,
    floatDuration: 7.8,
  },
] as const;

export function FloatingModules({
  progress,
  fadeWindow,
  driftYPx,
  shouldReduceMotion,
}: FloatingModulesProps) {
  const opacity = useTransform(progress, [fadeWindow[0], fadeWindow[1]], [0, 1], {
    clamp: true,
  });
  const driftY = useTransform(
    progress,
    [fadeWindow[0], fadeWindow[1]],
    [driftYPx, 0],
    { clamp: true }
  );

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 hidden select-none lg:block"
      style={{
        opacity: shouldReduceMotion ? 1 : opacity,
        y: shouldReduceMotion ? 0 : driftY,
      }}
    >
      {/* Left dashed connectors linking floating module cards to the outer edge of Solo */}
      <svg
        viewBox="0 0 208 560"
        fill="none"
        preserveAspectRatio="none"
        className="absolute left-0 top-0 z-10 h-full w-[208px]"
      >
        {/* Training -> Solo */}
        <path
          d="M 150 68 C 172 76, 184 114, 196 144"
          stroke="#C4B5FD"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        <circle cx="196" cy="144" r="4" fill="#8B5CF6" />

        {/* Events -> Solo */}
        <path
          d="M 154 260 C 170 260, 184 260, 196 260"
          stroke="#C4B5FD"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        <circle cx="196" cy="260" r="4" fill="#FF5A1F" />

        {/* Rental -> Solo (orange-tinted link) */}
        <path
          d="M 152 462 C 172 446, 186 404, 196 376"
          stroke="#FDBA9A"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        <circle cx="196" cy="376" r="4" fill="#16A34A" />
      </svg>

      {/* Left floating module cards (positioned cleanly in the left gutter) */}
      {LEFT_CARDS.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            className={`absolute z-20 ${card.positionClass}`}
            style={{ transform: `rotate(${card.rotate}deg)` }}
          >
            <motion.div
              animate={
                shouldReduceMotion
                  ? undefined
                  : { y: [-6, 6, -6] }
              }
              transition={
                shouldReduceMotion
                  ? undefined
                  : {
                      duration: card.floatDuration,
                      delay: card.floatDelay,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
              }
              className="w-[172px] rounded-2xl border border-white/80 bg-gradient-to-br from-white/95 via-white/90 to-[#F3EEFF]/90 p-3.5 shadow-[0_16px_36px_-10px_rgba(15,23,42,0.12)] ring-1 ring-[#0F172A]/[0.05] backdrop-blur-md"
            >
              <div className="mb-2 inline-flex size-8 items-center justify-center rounded-xl bg-[#FFF1EA] text-[#FF5A1F]">
                <Icon className="size-4" strokeWidth={2.2} />
              </div>
              <p className="font-display text-sm font-extrabold leading-tight text-[#0F172A]">
                {card.title}
              </p>
              <p className="mt-1 text-[11px] font-medium leading-snug text-[#64748B]">
                {card.sub}
              </p>
            </motion.div>
          </div>
        );
      })}

      {/* Right dashed connectors linking analytics & checklist to the outer edge of Scale */}
      <svg
        viewBox="0 0 208 560"
        fill="none"
        preserveAspectRatio="none"
        className="absolute right-0 top-0 z-10 h-full w-[208px]"
      >
        <path
          d="M 58 118 C 38 124, 24 156, 12 186"
          stroke="#C4B5FD"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        <circle cx="12" cy="186" r="4" fill="#FF5A1F" />

        <path
          d="M 56 326 C 38 320, 24 300, 12 282"
          stroke="#C4B5FD"
          strokeWidth="1.5"
          strokeDasharray="4 4"
          strokeLinecap="round"
        />
        <circle cx="12" cy="282" r="4" fill="#16A34A" />
      </svg>

      {/* Upper-right: glass card with orange ascending bar chart + trending arrow */}
      <div
        className="absolute right-0 top-16 z-20 xl:right-1"
        style={{ transform: "rotate(7deg)" }}
      >
        <motion.div
          animate={shouldReduceMotion ? undefined : { y: [-6, 6, -6] }}
          transition={
            shouldReduceMotion
              ? undefined
              : {
                  duration: 6.8,
                  delay: 0.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
          }
          className="w-[170px] rounded-2xl border border-white/80 bg-gradient-to-br from-white/95 via-white/90 to-[#F3EEFF]/90 p-3.5 shadow-[0_16px_36px_-10px_rgba(15,23,42,0.12)] ring-1 ring-[#0F172A]/[0.05] backdrop-blur-md"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#0F172A]">
              Revenue
            </span>
            <span className="inline-flex size-6 items-center justify-center rounded-lg bg-[#FFF1EA] text-[#FF5A1F]">
              <TrendingUp className="size-3.5" strokeWidth={2.5} />
            </span>
          </div>
          <div className="flex h-12 items-end gap-2 px-1 pt-1">
            <span className="h-4 flex-1 rounded-t-md bg-[#FFD9C7]" />
            <span className="h-6 flex-1 rounded-t-md bg-[#FFB494]" />
            <span className="h-8 flex-1 rounded-t-md bg-[#FF8A5B]" />
            <span className="h-11 flex-1 rounded-t-md bg-[#FF5A1F]" />
          </div>
        </motion.div>
      </div>

      {/* Lower-right: small glass card with two rows (green check circle + grey skeleton line) */}
      <div
        className="absolute right-0 top-[52%] z-20 xl:right-1"
        style={{ transform: "rotate(-6deg)" }}
      >
        <motion.div
          animate={shouldReduceMotion ? undefined : { y: [-6, 6, -6] }}
          transition={
            shouldReduceMotion
              ? undefined
              : {
                  duration: 7.5,
                  delay: 1.3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
          }
          className="w-[166px] space-y-2.5 rounded-2xl border border-white/80 bg-gradient-to-br from-white/95 via-white/90 to-[#F3EEFF]/90 p-3.5 shadow-[0_16px_36px_-10px_rgba(15,23,42,0.12)] ring-1 ring-[#0F172A]/[0.05] backdrop-blur-md"
        >
          <div className="flex items-center gap-2.5">
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#E8F8EE] text-[#16A34A]">
              <Check className="size-3" strokeWidth={3} />
            </span>
            <span className="h-2 flex-1 rounded-full bg-slate-200/90" />
          </div>
          <div className="flex items-center gap-2.5">
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#E8F8EE] text-[#16A34A]">
              <Check className="size-3" strokeWidth={3} />
            </span>
            <span className="h-2 w-3/4 rounded-full bg-slate-200/90" />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
