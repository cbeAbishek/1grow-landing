"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import illustrationsManifest from "@/data/illustrations.manifest.json";
import type { UseCaseCategory } from "@/data/useCases";
import { CATEGORY_ICONS } from "./useCaseIcons";

interface IllustrationStageProps {
  category: UseCaseCategory;
  reducedMotion: boolean;
}

/**
 * Unified illustration zone anchored to `data-left-col` (container-type: inline-size).
 * Isolated stacking context (`isolate`) ensures decorative blobs stay strictly behind
 * the artwork (`z-0` / `z-[1]` -> `z-[2]`) and never cover headings or text on mobile.
 */
export function IllustrationStage({
  category,
  reducedMotion,
}: IllustrationStageProps) {
  const CategoryIcon = CATEGORY_ICONS[category.icon];
  const { illustration } = category.panel;
  const spec = illustrationsManifest[category.id];
  const { bbox, width: imgW, height: imgH } = spec;
  const aspect = bbox.w / bbox.h;
  const wideWidthCqw = Number(Math.min(38, 38 * aspect).toFixed(2));

  return (
    <motion.div
      aria-hidden="true"
      initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={
        reducedMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 320, damping: 24, delay: 0.08 }
      }
      style={
        {
          "--uc-ill-wide-w": `${wideWidthCqw}cqw`,
        } as React.CSSProperties
      }
      className="relative isolate z-0 mx-auto mt-5 mb-7 w-[50cqw] min-w-[140px] max-w-[184px] md:mx-0 md:mt-7 md:mb-5 md:w-[58cqw] md:max-w-[216px] xl:absolute xl:bottom-[1cqw] xl:right-[1cqw] xl:my-0 xl:w-[var(--uc-ill-wide-w)] xl:min-w-0 xl:max-w-none"
    >
      {/* Artwork stage whose aspect-ratio equals the visible bbox (w / h) */}
      <div
        data-ill-stage
        className="relative isolate w-full"
        style={{ aspectRatio: `${bbox.w} / ${bbox.h}` }}
      >
        {/* z-0: Soft circle blob — contained behind artwork on mobile/tablet; peeks upper-center on wide */}
        <div
          data-ill-blob
          className="pointer-events-none absolute left-1/2 top-[48%] z-0 aspect-square w-[86%] -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors duration-300 xl:top-[7%] xl:w-[90%]"
          style={{ backgroundColor: "var(--uc-blob)" }}
        />

        {/* z-1: Ground ellipse — centered beneath stacked mobile/tablet art; offset -32% on wide */}
        <div
          data-ill-ground
          className="pointer-events-none absolute bottom-[2%] left-1/2 z-[1] w-[70%] -translate-x-1/2 translate-y-1/2 rounded-full opacity-70 transition-colors duration-300 xl:left-[-32%]"
          style={{
            aspectRatio: "0.7 / 0.26",
            backgroundColor: "var(--uc-blob)",
          }}
        />

        {/* z-2: Visible artwork filling the stage box */}
        {illustration ? (
          <div className="relative z-[2] h-full w-full">
            <Image
              src={illustration}
              alt=""
              aria-hidden="true"
              width={imgW}
              height={imgH}
              sizes="(min-width: 1280px) 240px, 216px"
              className="pointer-events-none absolute max-w-none select-none"
              style={{
                width: `${(imgW / bbox.w) * 100}%`,
                height: `${(imgH / bbox.h) * 100}%`,
                left: `${-(bbox.x / bbox.w) * 100}%`,
                top: `${-(bbox.y / bbox.h) * 100}%`,
              }}
            />
          </div>
        ) : (
          /* PLACEHOLDER: Rounded glossy tile fallback until bespoke category illustrations exist (bbox = tile box) */
          <div
            data-placeholder-illustration="true"
            className="relative z-[2] flex h-full w-full items-center justify-center rounded-[24px] border border-white/85 xl:rounded-[6cqw]"
            style={{
              background:
                "linear-gradient(145deg, color-mix(in srgb, var(--uc-accent) 62%, #FFFFFF) 0%, var(--uc-accent) 100%)",
              boxShadow:
                "inset 0 1.5px 0 rgba(255,255,255,0.75), 0 18px 34px -16px color-mix(in srgb, var(--uc-accent) 55%, transparent)",
            }}
          >
            <CategoryIcon
              className="h-[52%] w-[52%] text-white drop-shadow-xs"
              strokeWidth={1.8}
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}
