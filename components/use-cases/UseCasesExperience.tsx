"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { useCases, type UseCaseCategory } from "@/data/useCases";
import { UseCasesHero } from "./UseCasesHero";
import { UseCasesFilterBar, type FilterValue } from "./UseCasesFilterBar";
import { UseCaseCard } from "./UseCaseCard";
import "./use-cases.css";

const VALID_CATEGORIES = new Set<UseCaseCategory>(["training", "rental", "event"]);

function parseCategoryFromSearch(): FilterValue {
  if (typeof window === "undefined") return "all";
  const raw = new URLSearchParams(window.location.search).get("category");
  if (raw && VALID_CATEGORIES.has(raw as UseCaseCategory)) {
    return raw as UseCaseCategory;
  }
  return "all";
}

/**
 * Interactive Use Cases experience: aligned hero, segmented category filter
 * bar with shallow `?category=` URL synchronization, and container-query cards.
 */
export function UseCasesExperience() {
  const [selected, setSelected] = useState<FilterValue>("all");

  // Hydrate initial ?category= query parameter once after mount without SSR mismatch.
  useEffect(() => {
    const initial = parseCategoryFromSearch();
    if (initial !== "all") {
      setSelected(initial);
    }

    const onPopState = () => {
      setSelected(parseCategoryFromSearch());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const counts = useMemo<Record<FilterValue, number>>(() => {
    const tally: Record<FilterValue, number> = {
      all: useCases.length,
      training: 0,
      rental: 0,
      event: 0,
    };
    for (const item of useCases) {
      tally[item.category] += 1;
    }
    return tally;
  }, []);

  const filteredUseCases = useMemo(() => {
    if (selected === "all") return useCases;
    return useCases.filter((item) => item.category === selected);
  }, [selected]);

  const handleSelect = (next: FilterValue) => {
    setSelected(next);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      if (next === "all") {
        url.searchParams.delete("category");
      } else {
        url.searchParams.set("category", next);
      }
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    }
  };

  return (
    <main className="flex-1 bg-[linear-gradient(180deg,#FFF3EE_0%,#FFF9F5_48%,#FFF4EE_100%)]">
      <UseCasesHero />

      <section className="mx-auto max-w-[1440px] px-6 pb-20 sm:pb-24">
        <UseCasesFilterBar
          selected={selected}
          counts={counts}
          onSelect={handleSelect}
        />

        <p
          aria-live="polite"
          className="sr-only"
        >
          Showing {filteredUseCases.length} use {filteredUseCases.length === 1 ? "case" : "cases"}
        </p>

        <div
          id="use-cases-grid-panel"
          role="tabpanel"
          aria-labelledby={`uc-tab-${selected}`}
          className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:gap-5"
        >
          <AnimatePresence mode="popLayout">
            {filteredUseCases.map((item, idx) => (
              <UseCaseCard key={item.id} item={item} index={idx} />
            ))}
          </AnimatePresence>
        </div>
      </section>
    </main>
  );
}
