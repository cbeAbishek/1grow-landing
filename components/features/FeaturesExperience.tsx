"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import "@/components/use-cases/use-cases.css";
import {
  featureCategoryConfigs,
  getThemeForCategory,
  type FeatureCategoryId,
} from "./featureCategories";
import { FeaturesHero } from "./FeaturesHero";
import { FeaturesSelectorRow } from "./FeaturesSelectorRow";
import { FeaturesDetailPanel } from "./FeaturesDetailPanel";
import { PeachBackdrop } from "./PeachBackdrop";

const DEFAULT_CATEGORY_ID: FeatureCategoryId = "admissions";
const VALID_IDS = new Set<FeatureCategoryId>(
  featureCategoryConfigs.map((c) => c.id)
);

function parseCategoryFromQuery(): FeatureCategoryId | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("category");
  if (raw && VALID_IDS.has(raw.toLowerCase() as FeatureCategoryId)) {
    return raw.toLowerCase() as FeatureCategoryId;
  }
  return null;
}

/**
 * Interactive Features explorer mirroring the /use-cases design system:
 * warm peach wash, mascot hero, 4 category selector tabs, themed detail panel
 * with feature cards linking to /features/[slug], and pagination dots.
 */
export function FeaturesExperience() {
  const [activeId, setActiveId] = useState<FeatureCategoryId>(DEFAULT_CATEGORY_ID);
  const [direction, setDirection] = useState<number>(1);
  const [isMobile, setIsMobile] = useState<boolean>(false);

  const activeIndex = useMemo(
    () => featureCategoryConfigs.findIndex((c) => c.id === activeId),
    [activeId]
  );

  const activeCategory =
    featureCategoryConfigs[activeIndex] ?? featureCategoryConfigs[0];
  const activeTheme = getThemeForCategory(activeCategory.themeSourceId).theme;

  useEffect(() => {
    const initial = parseCategoryFromQuery();
    if (initial && initial !== DEFAULT_CATEGORY_ID) {
      const idx = featureCategoryConfigs.findIndex((c) => c.id === initial);
      setDirection(idx > 0 ? 1 : -1);
      setActiveId(initial);
    }

    const onPopState = () => {
      const next = parseCategoryFromQuery() ?? DEFAULT_CATEGORY_ID;
      setActiveId((prev) => {
        if (prev === next) return prev;
        const prevIdx = featureCategoryConfigs.findIndex((c) => c.id === prev);
        const nextIdx = featureCategoryConfigs.findIndex((c) => c.id === next);
        setDirection(nextIdx >= prevIdx ? 1 : -1);
        return next;
      });
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const selectCategory = useCallback(
    (nextId: FeatureCategoryId) => {
      if (nextId === activeId) return;
      const nextIdx = featureCategoryConfigs.findIndex((c) => c.id === nextId);
      setDirection(nextIdx >= activeIndex ? 1 : -1);
      setActiveId(nextId);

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
      const count = featureCategoryConfigs.length;
      const nextIdx =
        step === "next"
          ? (activeIndex + 1) % count
          : (activeIndex - 1 + count) % count;
      const nextCat = featureCategoryConfigs[nextIdx];
      if (!nextCat) return;
      setDirection(step === "next" ? 1 : -1);
      setActiveId(nextCat.id);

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

  const themeVars = useMemo(
    () =>
      ({
        "--uc-accent": activeTheme.accent,
        "--uc-selected-fill": activeTheme.selectorSelectedFill,
        "--uc-tag-bg": activeTheme.tagBg,
        "--uc-tag-text": activeTheme.tagText,
        "--uc-panel-bg-from": activeTheme.panelBgFrom,
        "--uc-panel-bg-to": activeTheme.panelBgTo,
        "--uc-blob": activeTheme.blob,
        "--uc-pill-bg": activeTheme.pillBg,
        "--uc-pill-star": activeTheme.pillStar,
        "--uc-dot-inactive": activeTheme.dotInactive,
      }) as React.CSSProperties,
    [activeTheme]
  );

  return (
    <main
      style={themeVars}
      className="relative isolate flex-1 overflow-x-clip bg-[#FFF4EE]"
    >
      <PeachBackdrop />

      <section className="relative z-10 mx-auto w-full max-w-[1520px] px-4 pb-14 sm:px-8 sm:pb-20 xl:px-10 xl:pb-24">
        <FeaturesHero />

        <FeaturesSelectorRow
          categories={featureCategoryConfigs}
          activeId={activeId}
          onSelect={selectCategory}
        />

        <p aria-live="polite" className="sr-only">
          Showing {activeCategory.label} features
        </p>

        <FeaturesDetailPanel
          category={activeCategory}
          direction={direction}
          isMobile={isMobile}
          onSwipe={handleStep}
        />

        {/* Pagination dots */}
        <div
          className="mt-5 flex items-center justify-center md:mt-[28px]"
          role="group"
          aria-label="Feature category pagination"
        >
          {featureCategoryConfigs.map((cat) => {
            const isActive = cat.id === activeId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => selectCategory(cat.id)}
                aria-label={`Show ${cat.label} features`}
                aria-current={isActive ? "true" : undefined}
                className="group relative -mx-[8px] flex h-[44px] w-[44px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--uc-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF4EE]"
              >
                <span
                  aria-hidden="true"
                  className="block rounded-full transition-all duration-200"
                  style={{
                    width: isActive ? "16px" : "14px",
                    height: isActive ? "16px" : "14px",
                    backgroundColor: isActive
                      ? "var(--uc-accent)"
                      : "var(--uc-dot-inactive)",
                  }}
                />
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
