"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  useCaseCategories,
  USE_CASES_CONFIG,
  type UseCaseCategoryId,
  type UseCaseCategoryItem,
} from "@/data/useCases";
import { UseCasesHero } from "./UseCasesHero";
import { CategorySelectorRow } from "./CategorySelectorRow";
import { CategoryDetailPanel } from "./CategoryDetailPanel";
import { CategoryPaginationDots } from "./CategoryPaginationDots";
import { UseCaseDetailModal } from "./UseCaseDetailModal";
import "./use-cases.css";

const VALID_IDS = new Set<UseCaseCategoryId>(
  useCaseCategories.map((c) => c.id)
);

function parseCategoryFromQuery(): UseCaseCategoryId | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("category");
  if (raw && VALID_IDS.has(raw as UseCaseCategoryId)) {
    return raw as UseCaseCategoryId;
  }
  return null;
}

/**
 * Interactive Use Cases category explorer: hero with mascot, 4 category
 * selector tabs, themed detail panel, pagination dots, and soft peach waves.
 */
export function UseCasesExperience() {
  const [activeId, setActiveId] = useState<UseCaseCategoryId>(
    USE_CASES_CONFIG.defaultCategoryId
  );
  const [direction, setDirection] = useState<number>(1);
  const [isMobile, setIsMobile] = useState<boolean>(false);
  const [selectedItem, setSelectedItem] =
    useState<UseCaseCategoryItem | null>(null);
  const isPausedRef = useRef(false);

  const activeIndex = useMemo(
    () => useCaseCategories.findIndex((c) => c.id === activeId),
    [activeId]
  );

  const activeCategory = useCaseCategories[activeIndex] ?? useCaseCategories[0];

  // Hydrate ?category= after mount without SSR mismatch and listen to popstate
  useEffect(() => {
    const initial = parseCategoryFromQuery();
    if (initial && initial !== USE_CASES_CONFIG.defaultCategoryId) {
      const idx = useCaseCategories.findIndex((c) => c.id === initial);
      setDirection(idx > 0 ? 1 : -1);
      setActiveId(initial);
    }

    const onPopState = () => {
      const next = parseCategoryFromQuery() ?? USE_CASES_CONFIG.defaultCategoryId;
      setActiveId((prev) => {
        if (prev === next) return prev;
        const prevIdx = useCaseCategories.findIndex((c) => c.id === prev);
        const nextIdx = useCaseCategories.findIndex((c) => c.id === next);
        setDirection(nextIdx >= prevIdx ? 1 : -1);
        return next;
      });
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Track mobile breakpoint (< 768px) for swipe interaction
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const selectCategory = useCallback(
    (nextId: UseCaseCategoryId) => {
      if (nextId === activeId) return;
      const nextIdx = useCaseCategories.findIndex((c) => c.id === nextId);
      setDirection(nextIdx >= activeIndex ? 1 : -1);
      setActiveId(nextId);
      setSelectedItem(null);

      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("category", nextId);
        window.history.replaceState(
          null,
          "",
          `${url.pathname}${url.search}${url.hash}`
        );
      }
    },
    [activeId, activeIndex]
  );

  const handleStep = useCallback(
    (step: "prev" | "next") => {
      const count = useCaseCategories.length;
      const nextIdx =
        step === "next"
          ? (activeIndex + 1) % count
          : (activeIndex - 1 + count) % count;
      const nextCat = useCaseCategories[nextIdx];
      if (!nextCat) return;
      setDirection(step === "next" ? 1 : -1);
      setActiveId(nextCat.id);
      setSelectedItem(null);

      if (typeof window !== "undefined") {
        const url = new URL(window.location.href);
        url.searchParams.set("category", nextCat.id);
        window.history.replaceState(
          null,
          "",
          `${url.pathname}${url.search}${url.hash}`
        );
      }
    },
    [activeIndex]
  );

  // Optional auto-rotate (disabled by default via USE_CASES_CONFIG.autoRotate)
  useEffect(() => {
    if (!USE_CASES_CONFIG.autoRotate) return;

    const id = window.setInterval(() => {
      if (isPausedRef.current || document.visibilityState === "hidden") return;
      handleStep("next");
    }, USE_CASES_CONFIG.autoRotateIntervalMs);

    return () => window.clearInterval(id);
  }, [handleStep]);

  const themeVars = useMemo(
    () =>
      ({
        "--uc-accent": activeCategory.theme.accent,
        "--uc-selected-fill": activeCategory.theme.selectorSelectedFill,
        "--uc-tag-bg": activeCategory.theme.tagBg,
        "--uc-tag-text": activeCategory.theme.tagText,
        "--uc-panel-bg-from": activeCategory.theme.panelBgFrom,
        "--uc-panel-bg-to": activeCategory.theme.panelBgTo,
        "--uc-blob": activeCategory.theme.blob,
        "--uc-pill-bg": activeCategory.theme.pillBg,
        "--uc-pill-star": activeCategory.theme.pillStar,
        "--uc-view-all-border": activeCategory.theme.viewAllBorder,
        "--uc-view-all-fill": activeCategory.theme.viewAllFill,
        "--uc-view-all-text": activeCategory.theme.viewAllText,
        "--uc-dot-inactive": activeCategory.theme.dotInactive,
      }) as React.CSSProperties,
    [activeCategory]
  );

  return (
    <main
      style={themeVars}
      onMouseEnter={() => {
        isPausedRef.current = true;
      }}
      onMouseLeave={() => {
        isPausedRef.current = false;
      }}
      onFocusCapture={() => {
        isPausedRef.current = true;
      }}
      onBlurCapture={() => {
        isPausedRef.current = false;
      }}
      onTouchStart={() => {
        isPausedRef.current = true;
      }}
      onTouchEnd={() => {
        isPausedRef.current = false;
      }}
      className="relative isolate flex-1 overflow-x-clip bg-[#FFF4EE]"
    >
      {/* Decorative soft peach waves (aria-hidden, clipped) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        {/* 1) Large soft hill behind hero art on the right */}
        <svg
          viewBox="0 0 920 420"
          preserveAspectRatio="none"
          className="absolute right-0 top-0 h-[360px] w-[72vw] max-w-[920px] xl:h-[420px]"
        >
          <path
            d="M120 0 H920 V380 C760 410, 560 320, 390 350 C220 380, 120 280, 70 180 C30 100, 50 35, 120 0 Z"
            fill="#FFE5D6"
            fillOpacity="0.7"
          />
        </svg>

        {/* 2) Soft wave at far left of hero bottom */}
        <svg
          viewBox="0 0 640 220"
          preserveAspectRatio="none"
          className="absolute left-0 top-[210px] h-[190px] w-[52vw] max-w-[640px] xl:top-[240px]"
        >
          <path
            d="M0 48 C130 10, 250 110, 390 88 C500 72, 575 130, 640 220 H0 Z"
            fill="#FFEFE6"
          />
        </svg>

        {/* 3) Soft wave along the bottom of the page */}
        <svg
          viewBox="0 0 1440 220"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 h-[180px] w-full xl:h-[220px]"
        >
          <path
            d="M0 118 C260 40, 520 165, 810 102 C1060 48, 1270 115, 1440 72 V220 H0 Z"
            fill="#FFE5D6"
            fillOpacity="0.7"
          />
          <path
            d="M0 156 C300 108, 620 198, 960 144 C1180 110, 1340 148, 1440 132 V220 H0 Z"
            fill="#FFEFE6"
          />
        </svg>
      </div>

      {/* Single aligned container for hero, selector row, detail panel & dots */}
      <section className="relative z-10 mx-auto w-full max-w-[1520px] px-4 pb-14 sm:px-8 sm:pb-20 xl:px-10 xl:pb-24">
        <UseCasesHero />

        <CategorySelectorRow
          categories={useCaseCategories}
          activeId={activeId}
          onSelect={selectCategory}
        />

        <p aria-live="polite" className="sr-only">
          Showing {activeCategory.label} use cases
        </p>

        <CategoryDetailPanel
          category={activeCategory}
          direction={direction}
          isMobile={isMobile}
          onSwipe={handleStep}
          onSelectItem={setSelectedItem}
        />

        <CategoryPaginationDots
          categories={useCaseCategories}
          activeId={activeId}
          onSelect={selectCategory}
        />
      </section>

      <UseCaseDetailModal
        item={selectedItem}
        category={activeCategory}
        onClose={() => setSelectedItem(null)}
      />
    </main>
  );
}
