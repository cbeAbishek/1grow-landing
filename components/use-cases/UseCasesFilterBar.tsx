"use client";

import { useRef, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  LayoutGrid,
  GraduationCap,
  Package,
  CalendarDays,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { UseCaseCategory } from "@/data/useCases";

export type FilterValue = "all" | UseCaseCategory;

interface FilterTabSpec {
  id: FilterValue;
  label: string;
  Icon: LucideIcon;
}

const FILTER_TABS: FilterTabSpec[] = [
  { id: "all", label: "All Use Cases", Icon: LayoutGrid },
  { id: "training", label: "Training", Icon: GraduationCap },
  { id: "rental", label: "Rental", Icon: Package },
  { id: "event", label: "Event", Icon: CalendarDays },
];

interface UseCasesFilterBarProps {
  selected: FilterValue;
  counts: Record<FilterValue, number>;
  onSelect: (next: FilterValue) => void;
}

/**
 * Single capsule segmented control filtering Use Cases with animated
 * dark-chocolate selection capsule and full roving-tabindex keyboard support.
 */
export function UseCasesFilterBar({
  selected,
  counts,
  onSelect,
}: UseCasesFilterBarProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = FILTER_TABS.findIndex((t) => t.id === selected);

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") {
      nextIndex = (index + 1) % FILTER_TABS.length;
    } else if (e.key === "ArrowLeft") {
      nextIndex = (index - 1 + FILTER_TABS.length) % FILTER_TABS.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = FILTER_TABS.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const target = FILTER_TABS[nextIndex];
      onSelect(target.id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="uc-filter-scroll overflow-x-auto pb-1 -mx-6 px-6 md:mx-0 md:px-0 md:overflow-visible">
      <div
        role="tablist"
        aria-label="Filter use cases by industry"
        className="inline-flex h-[66px] min-w-max items-center rounded-full border border-white/90 bg-[#FFF9F5] p-2 shadow-[0_10px_28px_-12px_rgba(79,35,31,0.12)] snap-x snap-mandatory"
      >
        {FILTER_TABS.map((tab, index) => {
          const isSelected = tab.id === selected;
          const Icon = tab.Icon;
          const count = counts[tab.id];
          const showDividerAfter =
            index < FILTER_TABS.length - 1 &&
            index !== activeIndex &&
            index + 1 !== activeIndex;

          return (
            <div key={tab.id} className="flex items-center snap-start">
              <button
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                id={`uc-tab-${tab.id}`}
                aria-selected={isSelected}
                aria-controls="use-cases-grid-panel"
                tabIndex={isSelected ? 0 : -1}
                onClick={() => onSelect(tab.id)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className={cn(
                  "relative flex h-[50px] items-center gap-2 rounded-full px-4 sm:px-5 text-[14.5px] font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF9F5]",
                  isSelected
                    ? "text-[#FFF9F5]"
                    : "text-[#4B3A35] hover:text-[#1E2338]"
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId="uc-active-filter-pill"
                    transition={{
                      duration: reducedMotion ? 0 : 0.25,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="absolute inset-0 z-0 rounded-full shadow-[0_6px_14px_-4px_rgba(79,35,31,0.38)]"
                    style={{
                      background:
                        "linear-gradient(180deg, #6B332E 0%, #4F231F 100%)",
                    }}
                  />
                )}

                <span className="relative z-10 flex items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                  <span
                    className={cn(
                      "inline-flex min-w-[22px] items-center justify-center rounded-full px-1.5 py-0.5 text-[12px] font-bold leading-none transition-colors duration-200",
                      isSelected
                        ? "bg-white/20 text-[#FFF9F5]"
                        : "bg-[#F2E7E0] text-[#4B3A35]"
                    )}
                  >
                    {count}
                  </span>
                </span>
              </button>

              {index < FILTER_TABS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "mx-1 h-6 w-px bg-[#EADFD8] transition-opacity duration-200",
                    showDividerAfter ? "opacity-100" : "opacity-0"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
