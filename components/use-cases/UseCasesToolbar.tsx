"use client";

import { useRef, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Search,
  X,
  LayoutGrid,
  GraduationCap,
  Package,
  CalendarHeart,
  Layers,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { USE_CASE_CATEGORIES, type UseCaseCategory } from "@/data/useCases";

export type FilterCategoryValue = "all" | UseCaseCategory;

interface TabDef {
  id: FilterCategoryValue;
  label: string;
  Icon: LucideIcon;
  dotColor?: string;
}

const TABS: TabDef[] = [
  { id: "all", label: "All Use Cases", Icon: LayoutGrid },
  {
    id: "training",
    label: "Training",
    Icon: GraduationCap,
    dotColor: USE_CASE_CATEGORIES[0].accent,
  },
  {
    id: "rental",
    label: "Rental",
    Icon: Package,
    dotColor: USE_CASE_CATEGORIES[1].accent,
  },
  {
    id: "events",
    label: "Events",
    Icon: CalendarHeart,
    dotColor: USE_CASE_CATEGORIES[2].accent,
  },
  {
    id: "operations",
    label: "Common Operations",
    Icon: Layers,
    dotColor: USE_CASE_CATEGORIES[3].accent,
  },
];

interface UseCasesToolbarProps {
  selectedCategory: FilterCategoryValue;
  counts: Record<FilterCategoryValue, number>;
  searchQuery: string;
  onSelectCategory: (next: FilterCategoryValue) => void;
  onSearchChange: (next: string) => void;
}

/**
 * Editorial filter + search bar for the Use Cases directory.
 */
export function UseCasesToolbar({
  selectedCategory,
  counts,
  searchQuery,
  onSelectCategory,
  onSearchChange,
}: UseCasesToolbarProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const searchRef = useRef<HTMLInputElement | null>(null);

  const handleTabKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") nextIndex = (index + 1) % TABS.length;
    else if (e.key === "ArrowLeft")
      nextIndex = (index - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = TABS.length - 1;

    if (nextIndex !== null) {
      e.preventDefault();
      onSelectCategory(TABS[nextIndex].id);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="rounded-[28px] border border-[#F1DFD2] bg-[#FFFDF9]/95 p-3 sm:p-4 shadow-[0_14px_34px_-22px_rgba(79,35,31,0.18)]">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        {/* Category filter tabs */}
        <div className="uc-filter-scroll overflow-x-auto pb-0.5 xl:overflow-visible xl:pb-0">
          <div
            role="tablist"
            aria-label="Filter use cases by business category"
            className="inline-flex min-w-max items-center gap-1.5 rounded-2xl bg-[#FFF4EE] p-1.5"
          >
            {TABS.map((tab, index) => {
              const isSelected = tab.id === selectedCategory;
              const Icon = tab.Icon;

              return (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`uc-filter-${tab.id}`}
                  aria-selected={isSelected}
                  aria-controls="use-cases-directory"
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => onSelectCategory(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, index)}
                  className={cn(
                    "relative flex h-11 items-center gap-2 rounded-xl px-3.5 sm:px-4 text-[13.5px] sm:text-[14px] font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF4EE]",
                    isSelected
                      ? "text-[#FFFDF9]"
                      : "text-[#4B3A35] hover:text-[#1E2338]"
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="uc-active-category-pill"
                      transition={{
                        duration: reducedMotion ? 0 : 0.22,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="absolute inset-0 z-0 rounded-xl shadow-[0_6px_14px_-5px_rgba(79,35,31,0.35)]"
                      style={{
                        background:
                          "linear-gradient(180deg, #6B332E 0%, #4F231F 100%)",
                      }}
                    />
                  )}

                  <span className="relative z-10 flex items-center gap-2">
                    <Icon
                      className="h-4 w-4 shrink-0"
                      style={{
                        color: isSelected
                          ? "#FFB68F"
                          : tab.dotColor ?? "#4B3A35",
                      }}
                      aria-hidden="true"
                    />
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        "inline-flex min-w-[22px] items-center justify-center rounded-full px-1.5 py-0.5 text-[11.5px] font-bold leading-none",
                        isSelected
                          ? "bg-white/20 text-[#FFFDF9]"
                          : "bg-white text-[#4B3A35]"
                      )}
                    >
                      {counts[tab.id]}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean SaaS search bar */}
        <div className="relative w-full xl:w-[340px] shrink-0">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A665C]"
            aria-hidden="true"
          />
          <input
            ref={searchRef}
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && searchQuery) {
                e.preventDefault();
                onSearchChange("");
              }
            }}
            placeholder="Search use cases (fees, WhatsApp, CRM)..."
            aria-label="Search use cases"
            className="h-12 w-full rounded-2xl border border-[#EAD8CC] bg-[#FFF8F4] pl-11 pr-10 text-[14px] font-medium text-[#1E2338] placeholder:text-[#7A665C] transition-colors focus:border-[#FF5A1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/20"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                onSearchChange("");
                searchRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#4B3A35] transition-colors hover:bg-[#FFE9DC] hover:text-[#B23B00]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
