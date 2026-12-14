"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, BookOpen, Clock } from "lucide-react";
import { OrangeSquiggleUnderline } from "@/components/use-cases/OrangeSquiggleUnderline";
import { UseCasesMascotArt } from "@/components/use-cases/UseCasesMascotArt";
import { SocialShare } from "@/components/content/social-share";
import { cn } from "@/lib/utils";
import type { Tutorial } from "@/lib/content";

interface TutorialDetailHeroProps {
  tutorial: Tutorial;
  tutorialUrl: string;
}

const difficultyStyles: Record<Tutorial["difficulty"], string> = {
  beginner: "bg-[#E2F7EC] text-[#15803D]",
  intermediate: "bg-[#FFF1D0] text-[#B45309]",
  advanced: "bg-[#FFE5E5] text-[#B91C1C]",
};

/**
 * Hero for /tutorials/[slug] matching the /use-cases design system:
 * back pill, category + difficulty + duration pills, two-tone Outfit H1
 * with hand-drawn orange underline on the final word, share controls, and mascot art.
 */
export function TutorialDetailHero({
  tutorial,
  tutorialUrl,
}: TutorialDetailHeroProps) {
  const reducedMotion = Boolean(useReducedMotion());

  const words = tutorial.title.trim().split(/\s+/);
  const lastWord = words.pop() ?? tutorial.title;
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
        <div className="relative z-20 min-w-0 flex-1 md:max-w-[54%] xl:max-w-[52%]">
          <motion.div
            {...textEntrance(0)}
            className="flex flex-wrap items-center gap-2"
          >
            <Link
              href="/tutorials"
              className="inline-flex h-[28px] items-center gap-1.5 rounded-full border border-[#F3E6DE] bg-white/85 px-3 text-[12px] font-bold text-[#4B5068] shadow-xs transition-colors hover:border-[#FF5A1F]/40 hover:text-[#FF5A1F] sm:h-[30px]"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              All Tutorials
            </Link>
            <span className="inline-flex h-[28px] items-center gap-1.5 rounded-full bg-[#FFE3B8] px-3 text-[11.5px] font-extrabold uppercase tracking-[0.03em] text-[#E8590C] sm:h-[30px]">
              <BookOpen className="size-3.5" aria-hidden="true" />
              {tutorial.category}
            </span>
            <span
              className={cn(
                "inline-flex h-[28px] items-center rounded-full px-3 text-[11.5px] font-bold capitalize sm:h-[30px]",
                difficultyStyles[tutorial.difficulty]
              )}
            >
              {tutorial.difficulty}
            </span>
            <span className="inline-flex h-[28px] items-center gap-1 rounded-full border border-[#F3E6DE] bg-white/85 px-3 text-[11.5px] font-semibold text-[#4B5068] sm:h-[30px]">
              <Clock className="size-3.5 text-[#FF5A1F]" aria-hidden="true" />
              {tutorial.estimatedTime}
            </span>
          </motion.div>

          <motion.h1
            {...textEntrance(0.08)}
            className="uc-hero-h1 mt-[20px] font-display font-extrabold tracking-[-0.025em] text-[#15183A] md:mt-[24px]"
          >
            {leadingWords ? `${leadingWords} ` : ""}
            <span className="relative inline-block pb-1.5 text-[#FF5A1F] sm:pb-2">
              {lastWord}
              <OrangeSquiggleUnderline />
            </span>
          </motion.h1>

          <motion.p
            {...textEntrance(0.16)}
            className="mt-[16px] max-w-[36rem] text-[16px] font-medium leading-[1.4] text-[#4B5068] sm:text-[clamp(17px,1.4vw,20px)] sm:leading-[1.35] md:mt-[20px]"
          >
            {tutorial.description}
          </motion.p>

          <motion.div {...textEntrance(0.22)} className="mt-5">
            <SocialShare title={tutorial.title} url={tutorialUrl} />
          </motion.div>
        </div>

        <div className="relative z-10 mx-auto mt-9 w-full max-w-[420px] shrink-0 sm:mt-10 md:mx-0 md:mt-0 md:w-[40vw] md:max-w-none lg:w-[44vw] xl:w-[min(37vw,620px)] xl:mr-[clamp(16px,5.2vw,84px)]">
          <UseCasesMascotArt variant="tutorials" />
        </div>
      </div>
    </div>
  );
}
