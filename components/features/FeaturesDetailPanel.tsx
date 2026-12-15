"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ArrowRight, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { IllustrationStage } from "@/components/use-cases/IllustrationStage";
import {
  getItemStyle,
  getThemeForCategory,
  type FeatureCategoryConfig,
} from "./featureCategories";

interface FeaturesDetailPanelProps {
  category: FeatureCategoryConfig;
  direction: number;
  isMobile: boolean;
  onSwipe: (dir: "prev" | "next") => void;
}

const slideVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? 24 : -24,
  }),
  center: {
    opacity: 1,
    x: 0,
    position: "relative" as const,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? -24 : 24,
    position: "absolute" as const,
    top: 0,
    left: 0,
    right: 0,
  }),
};

/**
 * Tabpanel displaying the active feature category's editorial header,
 * clay illustration stage, and feature item cards linking to /features/[slug].
 */
export function FeaturesDetailPanel({
  category,
  direction,
  isMobile,
  onSwipe,
}: FeaturesDetailPanelProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const CategoryIcon = category.icon;
  const themeCategory = getThemeForCategory(category.themeSourceId);
  const { theme } = themeCategory;

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (!isMobile) return;
    if (info.offset.x < -60 || info.velocity.x < -350) {
      onSwipe("next");
    } else if (info.offset.x > 60 || info.velocity.x > 350) {
      onSwipe("prev");
    }
  };

  return (
    <motion.div
      id="feat-detail-panel"
      role="tabpanel"
      data-cat={category.id}
      aria-labelledby={`feat-tab-${category.id}`}
      drag={isMobile && !reducedMotion ? "x" : false}
      dragDirectionLock
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.16}
      onDragEnd={handleDragEnd}
      style={{ touchAction: isMobile ? "pan-y" : undefined }}
      className="uc-detail-panel relative mt-5 rounded-[clamp(24px,3.3vw,48px)] border border-white p-4 shadow-[0_24px_60px_-28px_rgba(130,85,60,0.22)] sm:p-[22px] md:mt-[28px] md:min-h-[572px] md:p-[28px] xl:min-h-[388px] xl:p-[36px]"
    >
      {/* Clipped background-blob wrapper */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]"
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={`bg-${category.id}`}
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.3, ease: "easeOut" }}
            className="absolute inset-0"
            style={{
              background: `linear-gradient(135deg, ${theme.panelBgFrom} 0%, ${theme.panelBgTo} 100%)`,
            }}
          />
        </AnimatePresence>

        {/* Subtle ambient blob in panel top-right */}
        <div
          className="absolute -right-14 -top-14 h-44 w-44 rounded-full opacity-45 transition-colors duration-300 sm:-right-20 sm:-top-20 sm:h-60 sm:w-60 md:-right-24 md:-top-24 md:h-72 md:w-72"
          style={{ backgroundColor: "var(--uc-blob)" }}
        />
      </div>

      {/* Direction-aware crossfading panel content */}
      <div className="relative z-10">
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={category.id}
            custom={direction}
            variants={reducedMotion ? undefined : slideVariants}
            initial={reducedMotion ? false : "enter"}
            animate="center"
            exit={reducedMotion ? undefined : "exit"}
            transition={{
              duration: reducedMotion ? 0 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="flex flex-col md:grid md:grid-cols-[38%_minmax(0,1fr)] md:items-start md:gap-x-[28px] xl:grid-cols-[31%_1px_minmax(0,1fr)] xl:items-stretch xl:gap-x-[36px]"
          >
            {/* LEFT COLUMN */}
            <div
              data-left-col
              className="uc-panel-left relative isolate flex flex-col xl:min-h-[304px] xl:justify-start"
            >
              <div className="relative z-10">
                <span
                  className="inline-flex min-h-[24px] w-fit items-center gap-1.5 rounded-full px-[12px] py-0.5 text-[11.5px] font-extrabold uppercase tracking-[0.02em] transition-colors duration-300 sm:text-[12.5px]"
                  style={{
                    backgroundColor: "var(--uc-tag-bg)",
                    color: "var(--uc-tag-text)",
                  }}
                >
                  <CategoryIcon
                    data-tag-icon
                    className="h-[14px] w-[14px] shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span>{category.categoryName}</span>
                </span>

                <h2 className="mt-4 font-display text-[26px] font-extrabold leading-[1.1] tracking-[-0.02em] text-[#15183A] sm:mt-[18px] sm:text-[28px] md:text-[clamp(24px,9.2cqw,32px)] xl:text-[max(28px,7.8cqw)]">
                  {category.headingLines.map((line) => (
                    <span key={line} className="block xl:whitespace-nowrap">
                      {line}
                    </span>
                  ))}
                </h2>

                <p className="mt-3 text-[15px] font-medium leading-[1.5] text-[#3A3F58] sm:mt-[14px] md:text-[max(15px,3.7cqw)] xl:max-w-[57cqw] xl:leading-[1.45]">
                  {category.description}
                </p>
              </div>

              <IllustrationStage
                category={themeCategory}
                reducedMotion={reducedMotion}
              />
            </div>

            {/* VERTICAL DIVIDER (wide >= 1280px) */}
            <div
              data-divider
              aria-hidden="true"
              className="hidden w-px self-stretch bg-[#EADFD8] xl:block"
            />

            {/* RIGHT COLUMN */}
            <div className="relative z-10 mt-2 flex min-w-0 flex-col md:mt-0">
              <span
                className="inline-flex h-[28px] w-fit items-center gap-2 rounded-full px-[14px] text-[15px] font-extrabold text-[#15183A] transition-colors duration-300"
                style={{ backgroundColor: "var(--uc-pill-bg)" }}
              >
                <Star
                  className="h-[14px] w-[14px] shrink-0 transition-colors duration-300"
                  style={{
                    color: "var(--uc-pill-star)",
                    fill: "var(--uc-pill-star)",
                  }}
                  aria-hidden="true"
                />
                <span>Included Features</span>
              </span>

              <div className="mt-[12px] grid grid-cols-1 gap-[12px] xl:grid-cols-2 xl:gap-[14px]">
                {category.features.map((feat, idx) => {
                  const ItemIcon = feat.icon;
                  const itemStyle = getItemStyle(idx);
                  const isOddLast =
                    category.features.length % 2 === 1 &&
                    idx === category.features.length - 1;

                  return (
                    <motion.article
                      key={feat.slug}
                      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.28,
                        delay: reducedMotion ? 0 : idx * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={
                        {
                          "--uc-item-accent": itemStyle.accent,
                          "--uc-item-border": `${itemStyle.accent}99`,
                        } as React.CSSProperties
                      }
                      className={cn(
                        "uc-item-card uc-hover-lift group relative flex min-h-[88px] items-center gap-[clamp(10px,3cqw,18px)] rounded-[20px] border border-[#F3E6DE] bg-white p-3 pr-3.5 shadow-[0_10px_24px_-16px_rgba(120,80,55,0.22)] transition-all duration-200 focus-within:ring-2 focus-within:ring-[var(--uc-accent)] focus-within:ring-offset-2 focus-within:ring-offset-white sm:min-h-[104px] sm:rounded-[22px] sm:py-3.5 sm:pl-[clamp(12px,3cqw,16px)] sm:pr-[clamp(14px,4cqw,20px)]",
                        isOddLast && "xl:col-span-2"
                      )}
                    >
                      {/* Icon plate */}
                      <span
                        data-item-plate
                        aria-hidden="true"
                        className="flex h-[clamp(48px,17cqw,84px)] w-[clamp(48px,17cqw,84px)] shrink-0 items-center justify-center rounded-[clamp(12px,4.5cqw,20px)]"
                        style={{ backgroundColor: itemStyle.plate }}
                      >
                        <ItemIcon
                          data-item-icon
                          className="h-[clamp(24px,9cqw,42px)] w-[clamp(24px,9cqw,42px)]"
                          style={{ color: itemStyle.iconColor }}
                          strokeWidth={1.8}
                        />
                      </span>

                      {/* Title + tagline (stretched Link to /features/[slug]) */}
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[clamp(16px,4.5cqw,20px)] font-extrabold leading-[1.2] tracking-[-0.015em] text-[#15183A]">
                          <Link
                            href={`/features/${feat.slug}`}
                            aria-label={`Learn about ${feat.name} feature`}
                            className="after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none"
                          >
                            {feat.name}
                          </Link>
                        </h3>
                        <p className="mt-1 text-[clamp(13px,3.25cqw,14.5px)] font-medium leading-[1.45] text-[#4B5068] md:line-clamp-3">
                          {feat.tagline}
                        </p>
                      </div>

                      {/* Arrow circle */}
                      <span
                        aria-hidden="true"
                        className="uc-item-arrow-circle flex h-[clamp(30px,7.2cqw,34px)] w-[clamp(30px,7.2cqw,34px)] shrink-0 items-center justify-center rounded-full border-[1.5px] bg-white transition-all duration-200"
                      >
                        <ArrowRight
                          className="uc-arrow-nudge h-4 w-4 transition-transform duration-200"
                          strokeWidth={2.2}
                        />
                      </span>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
