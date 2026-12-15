"use client";

import { motion, useReducedMotion } from "framer-motion";
import { OrangeSquiggleUnderline } from "./OrangeSquiggleUnderline";
import { UseCasesMascotArt } from "./UseCasesMascotArt";

/**
 * Use Cases hero: badge, 2-line H1 with orange "Business Operation" + hand-drawn
 * underline under "Operation", 2-line summary, and mascot + app-window artwork.
 */
export function UseCasesHero() {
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
            USE CASES
          </motion.span>

          <motion.h1
            {...textEntrance(0.08)}
            className="uc-hero-h1 mt-[20px] font-display font-extrabold tracking-[-0.025em] text-[#15183A] md:mt-[28px]"
          >
            <span className="block">Explore Use Cases</span>
            <span className="block min-[360px]:whitespace-nowrap">
              by{" "}
              <span className="text-[#FF5A1F]">
                Business{" "}
                <span className="relative inline-block pb-1.5 sm:pb-2">
                  Operation
                  <OrangeSquiggleUnderline />
                </span>
              </span>
            </span>
          </motion.h1>

          <motion.p
            {...textEntrance(0.16)}
            className="mt-[16px] max-w-[34rem] text-[16px] font-medium leading-[1.4] text-[#4B5068] sm:text-[clamp(17px,1.4vw,20px)] sm:leading-[1.35] md:mt-[24px]"
          >
            Choose a business type to see its key use cases and how 1Grow solves
            real operational needs.
          </motion.p>
        </div>

        {/* Right mascot artwork (centered below copy on mobile <768px) */}
        <div className="relative z-10 mx-auto mt-9 w-full max-w-[420px] shrink-0 sm:mt-10 md:mx-0 md:mt-0 md:w-[40vw] md:max-w-none lg:w-[44vw] xl:w-[min(37vw,620px)] xl:mr-[clamp(16px,5.2vw,84px)]">
          <UseCasesMascotArt />
        </div>
      </div>
    </div>
  );
}
