"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Heart } from "lucide-react";
import { OrangeSquiggleUnderline } from "@/components/use-cases/OrangeSquiggleUnderline";
import { UseCasesMascotArt } from "@/components/use-cases/UseCasesMascotArt";

interface FeatureDetailHeroProps {
  category: string;
  name: string;
  tagline: string;
}

/**
 * Hero for /features/[slug] matching the /use-cases design system:
 * back pill + category eyebrow, two-tone Outfit H1 with hand-drawn orange
 * underline on the final word, tagline, Join Wishlist pill, and mascot art.
 */
export function FeatureDetailHero({
  category,
  name,
  tagline,
}: FeatureDetailHeroProps) {
  const reducedMotion = Boolean(useReducedMotion());

  const words = name.trim().split(/\s+/);
  const lastWord = words.pop() ?? name;
  const leadingWords = words.join(" ");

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
    <div className="relative isolate z-10 pt-[88px] pb-4 md:pt-[104px] md:pb-6 lg:pt-[108px] xl:min-h-[324px]">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between md:gap-4 xl:gap-8">
        {/* Left editorial copy */}
        <div className="relative z-20 min-w-0 flex-1 md:max-w-[54%] xl:max-w-[50%]">
          <motion.div
            {...textEntrance(0)}
            className="flex flex-wrap items-center gap-2.5"
          >
            <Link
              href={`/features?category=${encodeURIComponent(category.toLowerCase())}`}
              className="inline-flex h-[28px] items-center gap-1.5 rounded-full border border-[#F3E6DE] bg-white/85 px-3 text-[12px] font-bold text-[#4B5068] shadow-xs transition-colors hover:border-[#FF5A1F]/40 hover:text-[#FF5A1F] sm:h-[30px]"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              All Features
            </Link>
            <span className="inline-flex h-[28px] items-center rounded-full bg-[#FFE3B8] px-[14px] text-[12px] font-extrabold uppercase tracking-[0.04em] text-[#E8590C] sm:h-[30px] sm:text-[12.5px]">
              {category}
            </span>
          </motion.div>

          <motion.h1
            {...textEntrance(0.08)}
            className="uc-hero-h1 mt-[20px] font-display font-extrabold tracking-[-0.025em] text-[#15183A] md:mt-[26px]"
          >
            {leadingWords ? `${leadingWords} ` : ""}
            <span className="relative inline-block pb-1.5 text-[#FF5A1F] sm:pb-2">
              {lastWord}
              <OrangeSquiggleUnderline />
            </span>
          </motion.h1>

          <motion.p
            {...textEntrance(0.16)}
            className="mt-[16px] max-w-[36rem] text-[16px] font-medium leading-[1.4] text-[#4B5068] sm:text-[clamp(17px,1.4vw,20px)] sm:leading-[1.35] md:mt-[22px]"
          >
            {tagline}
          </motion.p>

          <motion.div
            {...textEntrance(0.22)}
            className="mt-6 flex flex-wrap items-center gap-3"
          >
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

        {/* Right mascot artwork */}
        <div className="relative z-10 mx-auto mt-9 w-full max-w-[420px] shrink-0 sm:mt-10 md:mx-0 md:mt-0 md:w-[40vw] md:max-w-none lg:w-[44vw] xl:w-[min(37vw,620px)] xl:mr-[clamp(16px,5.2vw,84px)]">
          <UseCasesMascotArt variant="features" />
        </div>
      </div>
    </div>
  );
}
