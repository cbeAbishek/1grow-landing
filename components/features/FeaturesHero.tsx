"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Heart } from "lucide-react";
import { OrangeSquiggleUnderline } from "@/components/use-cases/OrangeSquiggleUnderline";
import { UseCasesMascotArt } from "@/components/use-cases/UseCasesMascotArt";

/**
 * Features hero matching the /use-cases visual language: peach eyebrow pill,
 * two-tone Outfit H1 with hand-drawn orange underline, lead copy, pill CTA,
 * and the 3D clay mascot + app-window composition.
 */
export function FeaturesHero() {
  const reducedMotion = Boolean(useReducedMotion());

  const textEntrance = (delaySec: number) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.42,
            delay: delaySec,
            ease: [0.22, 1, 0.36, 1] as const,
          },
        };

  return (
    <div className="relative isolate z-10 pt-[88px] pb-3 md:pt-[104px] md:pb-4 lg:pt-[108px] xl:min-h-[324px] xl:pb-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between md:gap-4 xl:gap-8">
        {/* Left editorial copy */}
        <div className="relative z-20 min-w-0 flex-1 md:max-w-[54%] xl:max-w-[49%]">
          <motion.span
            {...textEntrance(0)}
            className="inline-flex h-[28px] items-center rounded-full bg-[#FFE3B8] px-[14px] text-[12px] font-extrabold uppercase tracking-[0.04em] text-[#E8590C] sm:h-[30px] sm:text-[12.5px]"
          >
            FEATURES
          </motion.span>

          <motion.h1
            {...textEntrance(0.08)}
            className="uc-hero-h1 mt-[20px] font-display font-extrabold tracking-[-0.025em] text-[#15183A] md:mt-[28px]"
          >
            <span className="block">Everything you need</span>
            <span className="block min-[360px]:whitespace-nowrap">
              for{" "}
              <span className="text-[#FF5A1F]">
                Modern{" "}
                <span className="relative inline-block pb-1.5 sm:pb-2">
                  Operations
                  <OrangeSquiggleUnderline />
                </span>
              </span>
            </span>
          </motion.h1>

          <motion.p
            {...textEntrance(0.16)}
            className="mt-[16px] max-w-[34rem] text-[16px] font-medium leading-[1.4] text-[#4B5068] sm:text-[clamp(17px,1.4vw,20px)] sm:leading-[1.35] md:mt-[24px]"
          >
            Comprehensive business management features organized by function -
            not a scattered list of tools. Each category integrates with our
            billing, CRM, and analytics engine.
          </motion.p>

          <motion.div {...textEntrance(0.22)} className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              href="/wishlist"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#FF5A1F] px-6 text-[14.5px] font-bold text-white shadow-[0_14px_28px_-14px_rgba(255,90,31,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E8590C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF4EE]"
              aria-label="Join the 1Grow early access wishlist"
            >
              <Heart className="size-4" aria-hidden="true" />
              Join Wishlist
            </Link>
          </motion.div>
        </div>

        {/* Right mascot artwork (centered below copy on mobile <768px) */}
        <div className="relative z-10 mx-auto mt-9 w-full max-w-[420px] shrink-0 sm:mt-10 md:mx-0 md:mt-0 md:w-[40vw] md:max-w-none lg:w-[44vw] xl:w-[min(37vw,620px)] xl:mr-[clamp(16px,5.2vw,84px)]">
          <UseCasesMascotArt variant="features" />
        </div>
      </div>
    </div>
  );
}
