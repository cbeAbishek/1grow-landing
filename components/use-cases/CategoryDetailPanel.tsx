"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import { ArrowRight, ChevronRight, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { UseCaseCategory } from "@/data/useCases";
import { CATEGORY_ICONS, USE_CASE_ITEM_ICONS } from "./useCaseIcons";

interface CategoryDetailPanelProps {
  category: UseCaseCategory;
  direction: number;
  isMobile: boolean;
  onSwipe: (dir: "prev" | "next") => void;
}

/**
 * Category illustration: renders the real raster/SVG illustration when provided,
 * otherwise renders the glossy placeholder tile + soft theme blob + ground ellipse.
 */
function CategoryIllustration({
  category,
  reducedMotion,
}: {
  category: UseCaseCategory;
  reducedMotion: boolean;
}) {
  const CategoryIcon = CATEGORY_ICONS[category.icon];
  const { illustration } = category.panel;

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
      className="relative mx-auto my-4 w-[55cqw] max-w-[200px] md:mx-0 md:mt-6 md:mb-0 md:w-[60%] md:max-w-[210px] xl:absolute xl:bottom-0 xl:right-[5cqw] xl:my-0 xl:w-[38cqw] xl:max-w-none"
    >
      {/* Soft theme blob circle behind upper-right of illustration */}
      <div
        className="pointer-events-none absolute -right-[8%] -top-[16%] h-[92%] w-[92%] rounded-full transition-colors duration-300 xl:h-[35cqw] xl:w-[35cqw]"
        style={{ backgroundColor: "var(--uc-blob)" }}
      />

      {illustration ? (
        <div className="relative z-10 flex items-center justify-center">
          <Image
            src={illustration}
            alt=""
            aria-hidden="true"
            width={240}
            height={240}
            className="h-auto w-full object-contain"
          />
        </div>
      ) : (
        /* PLACEHOLDER: Rounded glossy tile fallback until bespoke category illustrations exist */
        <div
          data-placeholder-illustration="true"
          className="relative z-10 flex flex-col items-center justify-end"
        >
          <div
            className="flex aspect-square w-[64%] items-center justify-center rounded-[26%] border border-white/85 xl:h-[22cqw] xl:w-[22cqw] xl:rounded-[6cqw]"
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

          {/* Soft ellipse ground shadow in theme blob colour (no CSS filter) */}
          <div
            className="mt-2 h-[10px] w-[58%] rounded-full transition-colors duration-300 xl:mt-[1.4cqw] xl:h-[2.4cqw] xl:w-[20cqw]"
            style={{ backgroundColor: "var(--uc-blob)" }}
          />
        </div>
      )}
    </motion.div>
  );
}

const slideVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? 24 : -24,
  }),
  center: {
    opacity: 1,
    x: 0,
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? -24 : 24,
  }),
};

/**
 * Tabpanel displaying the active category's editorial header, illustration,
 * use-case items grid, and View All CTA with crossfading background theme.
 */
export function CategoryDetailPanel({
  category,
  direction,
  isMobile,
  onSwipe,
}: CategoryDetailPanelProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const CategoryIcon = CATEGORY_ICONS[category.icon];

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

  const viewAllButton = (
    <Link
      href={category.panel.viewAllHref}
      className="uc-hover-lift inline-flex h-[48px] w-full items-center justify-center gap-1.5 rounded-full border-[1.5px] px-6 text-[17px] font-extrabold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--uc-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF4EE] md:w-auto md:min-w-[318px]"
      style={{
        borderColor: "var(--uc-view-all-border)",
        backgroundColor: "var(--uc-view-all-fill)",
        color: "var(--uc-view-all-text)",
      }}
    >
      <span>{category.panel.viewAllLabel}</span>
      <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
    </Link>
  );

  return (
    <motion.div
      id="uc-detail-panel"
      role="tabpanel"
      aria-labelledby={`uc-tab-${category.id}`}
      drag={isMobile && !reducedMotion ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.16}
      onDragEnd={handleDragEnd}
      style={{ touchAction: isMobile ? "pan-y" : undefined }}
      className="uc-detail-panel relative mt-[28px] min-h-[1040px] sm:min-h-[960px] md:min-h-[660px] xl:min-h-[464px] overflow-hidden rounded-[clamp(28px,3.3vw,48px)] border border-white p-[20px] md:p-[28px] xl:p-[36px] shadow-[0_24px_60px_-28px_rgba(130,85,60,0.22)]"
    >
      {/* Crossfading panel background gradient layer (~300ms) */}
      <AnimatePresence initial={false}>
        <motion.div
          key={`bg-${category.id}`}
          aria-hidden="true"
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.3, ease: "easeOut" }}
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background: `linear-gradient(135deg, ${category.theme.panelBgFrom} 0%, ${category.theme.panelBgTo} 100%)`,
          }}
        />
      </AnimatePresence>

      {/* Subtle ambient blob in panel top-right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 z-0 h-72 w-72 rounded-full opacity-45 transition-colors duration-300"
        style={{ backgroundColor: "var(--uc-blob)" }}
      />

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
            <div className="uc-panel-left relative flex flex-col xl:justify-center xl:min-h-[304px]">
              <span
                className="inline-flex h-[24px] w-fit items-center gap-1.5 rounded-full px-[12px] text-[12.5px] font-extrabold uppercase tracking-[0.02em] transition-colors duration-300"
                style={{
                  backgroundColor: "var(--uc-tag-bg)",
                  color: "var(--uc-tag-text)",
                }}
              >
                <CategoryIcon className="h-[14px] w-[14px] shrink-0" strokeWidth={2} aria-hidden="true" />
                <span>{category.panel.tag}</span>
              </span>

              <h2 className="mt-[18px] font-display text-[28px] font-extrabold leading-[1.1] tracking-[-0.02em] text-[#15183A] md:text-[max(28px,7.8cqw)]">
                {category.panel.headingLines.map((line) => (
                  <span key={line} className="block xl:whitespace-nowrap">
                    {line}
                  </span>
                ))}
              </h2>

              <p className="mt-[14px] text-[max(15px,3.7cqw)] font-medium leading-[1.45] text-[#3A3F58] xl:max-w-[55cqw]">
                {category.panel.description}
              </p>

              <CategoryIllustration
                category={category}
                reducedMotion={reducedMotion}
              />
            </div>

            {/* VERTICAL DIVIDER (wide >= 1280px) */}
            <div
              aria-hidden="true"
              className="hidden w-px self-stretch bg-[#EADFD8] xl:block"
            />

            {/* RIGHT COLUMN */}
            <div className="mt-2 flex min-w-0 flex-col md:mt-0">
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
                <span>Main Use Cases</span>
              </span>

              <div className="mt-[12px] grid grid-cols-1 gap-[12px] xl:grid-cols-2 xl:gap-[14px]">
                {category.items.map((item, idx) => {
                  const ItemIcon = USE_CASE_ITEM_ICONS[item.icon];
                  const isOddLast =
                    category.items.length % 2 === 1 &&
                    idx === category.items.length - 1;

                  return (
                    <motion.article
                      key={item.id}
                      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.28,
                        delay: reducedMotion ? 0 : idx * 0.06,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      style={
                        {
                          "--uc-item-accent": item.accent,
                          "--uc-item-border": `${item.accent}99`,
                        } as React.CSSProperties
                      }
                      className={cn(
                        "uc-item-card uc-hover-lift group relative flex min-h-[107px] items-center gap-[clamp(12px,3.2cqw,18px)] rounded-[22px] border border-[#F3E6DE] bg-white py-3.5 pl-[clamp(12px,3cqw,16px)] pr-[clamp(14px,4cqw,20px)] shadow-[0_10px_24px_-16px_rgba(120,80,55,0.22)] transition-all duration-200 focus-within:ring-2 focus-within:ring-[var(--uc-accent)] focus-within:ring-offset-2 focus-within:ring-offset-white",
                        isOddLast && "xl:col-span-2"
                      )}
                    >
                      {/* Icon plate */}
                      <span
                        aria-hidden="true"
                        className="flex h-[clamp(58px,18.8cqw,84px)] w-[clamp(58px,18.8cqw,84px)] shrink-0 items-center justify-center rounded-[clamp(14px,4.5cqw,20px)]"
                        style={{ backgroundColor: item.plate }}
                      >
                        <ItemIcon
                          className="h-[clamp(28px,10cqw,42px)] w-[clamp(28px,10cqw,42px)]"
                          style={{ color: item.iconColor ?? item.accent }}
                          strokeWidth={1.8}
                        />
                      </span>

                      {/* Title + description (stretched link on title) */}
                      <div className="min-w-0 flex-1">
                        <h3 className="text-[clamp(16px,4.5cqw,20px)] font-extrabold leading-[1.2] tracking-[-0.015em] text-[#15183A]">
                          <Link
                            href={item.href}
                            className="after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none"
                          >
                            {item.title}
                          </Link>
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[clamp(13px,3.25cqw,14.5px)] font-medium leading-[1.4] text-[#4B5068] sm:line-clamp-3">
                          {item.description}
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

              {/* Compact & Mobile VIEW ALL button inside right column */}
              <div className="mt-5 flex justify-center xl:hidden">
                {viewAllButton}
              </div>
            </div>

            {/* Wide VIEW ALL button centered across both columns */}
            <div className="hidden xl:col-span-3 xl:mt-[24px] xl:flex xl:justify-center">
              {viewAllButton}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
