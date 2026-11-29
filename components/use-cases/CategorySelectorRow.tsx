"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  UseCaseCategory,
  UseCaseCategoryId,
} from "@/data/useCases";
import { CATEGORY_ICONS } from "./useCaseIcons";

interface CategorySelectorRowProps {
  categories: UseCaseCategory[];
  activeId: UseCaseCategoryId;
  onSelect: (id: UseCaseCategoryId) => void;
}

/**
 * Interactive 4-card category tablist with shared layoutId outline + downward
 * pointer triangle, compact tablet cards, and scroll-snap rail on mobile.
 */
export function CategorySelectorRow({
  categories,
  activeId,
  onSelect,
}: CategorySelectorRowProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hasMountedRef = useRef(false);

  // On mobile horizontal rail, gently center the selected card when selection changes
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    const container = scrollContainerRef.current;
    if (!container || typeof window === "undefined") return;
    if (window.innerWidth >= 768) return;

    const activeIdx = categories.findIndex((c) => c.id === activeId);
    const activeBtn = tabRefs.current[activeIdx];
    if (!activeBtn) return;

    const targetLeft =
      activeBtn.offsetLeft -
      (container.clientWidth - activeBtn.clientWidth) / 2;

    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [activeId, categories, reducedMotion]);

  const handleKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") {
      nextIndex = (index + 1) % categories.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (index - 1 + categories.length) % categories.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = categories.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const target = categories[nextIndex];
      onSelect(target.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="mt-[28px]">
      <div
        ref={scrollContainerRef}
        className="uc-selector-scroll uc-mobile-edge-fade -mx-5 overflow-x-auto px-5 pb-4 pt-1 md:mx-0 md:overflow-visible md:px-0"
      >
        <div
          role="tablist"
          aria-label="Business operation categories"
          className="flex w-max gap-3 md:grid md:w-full md:grid-cols-4 md:gap-2 lg:gap-3 xl:gap-[clamp(14px,1.2%,20px)]"
        >
          {categories.map((cat, index) => {
            const isSelected = cat.id === activeId;
            const Icon = CATEGORY_ICONS[cat.icon];

            return (
              <motion.div
                key={cat.id}
                initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.36,
                  delay: reducedMotion ? 0 : 0.18 + index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative snap-center shrink-0 md:shrink"
              >
                <button
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`uc-tab-${cat.id}`}
                  aria-selected={isSelected}
                  aria-controls="uc-detail-panel"
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => onSelect(cat.id)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  className={cn(
                    "uc-selector-card uc-hover-lift group relative flex w-[240px] min-h-[68px] cursor-pointer items-center text-left overflow-visible rounded-[22px] border border-white bg-[#FFFAF7] shadow-[0_12px_30px_-18px_rgba(150,100,70,0.35)] transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--uc-accent)] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#FFF4EE] md:w-full md:min-h-[70px] md:rounded-[24px] xl:min-h-[112px] xl:rounded-[7.9cqw]",
                    isSelected && "z-10"
                  )}
                >
                  {/* Shared sliding outline + tinted fill */}
                  {isSelected && (
                    <motion.span
                      layoutId="uc-selector-active-outline"
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-0 rounded-[inherit] transition-colors duration-300"
                      style={{
                        backgroundColor: "var(--uc-selected-fill)",
                        border: "1.5px solid var(--uc-accent)",
                        boxShadow:
                          "0 16px 36px -14px color-mix(in srgb, var(--uc-accent) 40%, transparent)",
                      }}
                    />
                  )}

                  {/* Shared sliding downward-pointing triangle (tablet + wide only) */}
                  {isSelected && (
                    <motion.span
                      layoutId="uc-selector-pointer-triangle"
                      transition={
                        reducedMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-[10px] left-1/2 z-20 hidden -translate-x-1/2 md:flex xl:-bottom-[13px]"
                    >
                      <svg
                        viewBox="0 0 28 14"
                        fill="none"
                        className="h-[11px] w-[22px] transition-colors duration-300 xl:h-[14px] xl:w-[max(26px,8cqw)]"
                        style={{ color: "var(--uc-accent)" }}
                      >
                        <path
                          d="M2 0H26L15.6 12.2C14.75 13.2 13.25 13.2 12.4 12.2L2 0Z"
                          fill="currentColor"
                        />
                      </svg>
                    </motion.span>
                  )}

                  {/* Compact & Mobile layout (< 1280px) */}
                  <div className="relative z-10 flex w-full items-center gap-2 px-2.5 py-2.5 lg:gap-2.5 lg:px-3.5 xl:hidden">
                    <span
                      aria-hidden="true"
                      className="flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-[9px] transition-colors duration-200 lg:h-[30px] lg:w-[30px] lg:rounded-[10px]"
                      style={{
                        backgroundColor: isSelected
                          ? "rgba(255,255,255,0.85)"
                          : `${cat.theme.accent}14`,
                        color: cat.theme.accent,
                      }}
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                    </span>

                    <span className="min-w-0 flex-1 text-[12.5px] font-extrabold leading-[1.15] text-[#15183A] sm:text-[13px] lg:text-[14.5px]">
                      {cat.label}
                    </span>

                    <span
                      aria-hidden="true"
                      className="flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full border bg-white transition-all duration-200 lg:h-[30px] lg:w-[30px]"
                      style={{
                        borderColor: isSelected
                          ? "var(--uc-accent)"
                          : "#EADFD8",
                        color: isSelected ? "var(--uc-accent)" : "#15183A",
                      }}
                    >
                      <ArrowRight
                        className="uc-arrow-nudge h-3 w-3 transition-transform duration-200 lg:h-3.5 lg:w-3.5"
                        strokeWidth={2.2}
                      />
                    </span>
                  </div>

                  {/* Wide layout (>= 1280px) sized in cqw */}
                  <div className="relative z-10 hidden w-full items-center py-[4.5cqw] pl-[27.5cqw] pr-[19.5cqw] xl:flex">
                    {/* Icon box at left 7.9cqw */}
                    <span
                      aria-hidden="true"
                      className="absolute left-[7.9cqw] top-1/2 flex h-[14.7cqw] w-[14.7cqw] -translate-y-1/2 items-center justify-center rounded-[4.2cqw] transition-colors duration-200"
                      style={{
                        backgroundColor: isSelected
                          ? "rgba(255,255,255,0.9)"
                          : `${cat.theme.accent}14`,
                        color: cat.theme.accent,
                      }}
                    >
                      <Icon
                        className="h-[7.6cqw] w-[7.6cqw]"
                        strokeWidth={1.8}
                      />
                    </span>

                    {/* Title + shortDescription */}
                    <div className="min-w-0 flex-1">
                      <span className="block text-[max(16px,5.4cqw)] font-extrabold leading-[1.15] tracking-[-0.015em] text-[#15183A]">
                        {cat.label}
                      </span>
                      <span className="mt-[1.4cqw] line-clamp-2 block text-[max(12.5px,4cqw)] font-medium leading-[1.3] text-[#4B5068]">
                        {cat.shortDescription}
                      </span>
                    </div>

                    {/* Arrow circle at right 6.8cqw */}
                    <span
                      aria-hidden="true"
                      className="absolute right-[6.8cqw] top-1/2 flex h-[max(32px,9.6cqw)] w-[max(32px,9.6cqw)] -translate-y-1/2 items-center justify-center rounded-full border bg-white transition-all duration-200"
                      style={{
                        borderColor: isSelected
                          ? "var(--uc-accent)"
                          : "#EADFD8",
                        color: isSelected ? "var(--uc-accent)" : "#15183A",
                      }}
                    >
                      <ArrowRight
                        className="uc-arrow-nudge h-[17px] w-[17px] transition-transform duration-200"
                        strokeWidth={2.2}
                      />
                    </span>
                  </div>
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
