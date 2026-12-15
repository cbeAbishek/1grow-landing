"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Clock,
  GraduationCap,
  Layers,
  Package,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import type { Tutorial } from "@/lib/content";
import { useCaseCategories, type UseCaseCategoryId } from "@/data/useCases";
import { OrangeSquiggleUnderline } from "@/components/use-cases/OrangeSquiggleUnderline";
import { UseCasesMascotArt } from "@/components/use-cases/UseCasesMascotArt";
import { IllustrationStage } from "@/components/use-cases/IllustrationStage";
import { PeachBackdrop } from "@/components/features/PeachBackdrop";
import { getItemStyle } from "@/components/features/featureCategories";
import { cn } from "@/lib/utils";
import "@/components/use-cases/use-cases.css";

interface TutorialsExperienceProps {
  tutorials: Tutorial[];
  categories: string[];
}

interface TutorialTabConfig {
  id: string;
  label: string;
  shortDescription: string;
  themeSourceId: UseCaseCategoryId;
  headingLines: [string, string];
  description: string;
  icon: typeof BookOpen;
}

const difficultyStyles: Record<Tutorial["difficulty"], string> = {
  beginner: "bg-[#E2F7EC] text-[#15803D]",
  intermediate: "bg-[#FFF1D0] text-[#B45309]",
  advanced: "bg-[#FFE5E5] text-[#B91C1C]",
};

function getTabConfig(cat: string): TutorialTabConfig {
  if (cat === "All") {
    return {
      id: "All",
      label: "All Tutorials",
      shortDescription: "Browse every step-by-step guide across 1Grow.",
      themeSourceId: "training",
      headingLines: ["Master 1Grow", "Step by Step"],
      description:
        "Follow practical, hands-on walkthroughs to set up your account, automate fees, and manage operations.",
      icon: Sparkles,
    };
  }
  if (cat === "Getting Started") {
    return {
      id: cat,
      label: "Getting Started",
      shortDescription: "Set up your account, branches, and team in minutes.",
      themeSourceId: "common",
      headingLines: ["Launch Fast", "With Confidence"],
      description:
        "Everything you need to create your organization, activate modules, and invite your team.",
      icon: Layers,
    };
  }
  if (cat === "Training Management") {
    return {
      id: cat,
      label: "Training Management",
      shortDescription: "Automate fee plans, reminders, and student tracking.",
      themeSourceId: "training",
      headingLines: ["Automate Your", "Training Institute"],
      description:
        "Configure fee plans, payment reminders, and automated receipts for your academy.",
      icon: GraduationCap,
    };
  }
  return {
    id: cat,
    label: cat,
    shortDescription: "Manage rental catalogs, availability, and bookings.",
    themeSourceId: "rental",
    headingLines: ["Streamline", "Rental Operations"],
    description:
      "Create your rental catalog, configure availability rules, and manage the booking lifecycle.",
    icon: Package,
  };
}

/**
 * Interactive Tutorials explorer mirroring the /use-cases design system:
 * warm peach wash, mascot hero, category selector tabs, search filter,
 * and themed detail panel with tutorial cards.
 */
export function TutorialsExperience({
  tutorials,
  categories,
}: TutorialsExperienceProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const tabs = useMemo(
    () => ["All", ...categories].map(getTabConfig),
    [categories]
  );

  const [activeId, setActiveId] = useState<string>("All");
  const [query, setQuery] = useState<string>("");

  const activeTab = useMemo(
    () => tabs.find((t) => t.id === activeId) ?? tabs[0],
    [tabs, activeId]
  );

  const themeCategory = useMemo(
    () =>
      useCaseCategories.find((c) => c.id === activeTab.themeSourceId) ??
      useCaseCategories[0],
    [activeTab.themeSourceId]
  );
  const activeTheme = themeCategory.theme;

  const filteredTutorials = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tutorials.filter((t) => {
      const matchesCat = activeId === "All" || t.category === activeId;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });
  }, [tutorials, activeId, query]);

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

  const ActiveTabIcon = activeTab.icon;

  return (
    <main
      style={themeVars}
      className="relative isolate flex-1 overflow-x-clip bg-[#FFF4EE]"
    >
      <PeachBackdrop />

      <section className="relative z-10 mx-auto w-full max-w-[1520px] px-4 pb-14 sm:px-8 sm:pb-20 xl:px-10 xl:pb-24">
        {/* Hero */}
        <div className="relative isolate z-10 pt-[88px] pb-3 md:pt-[104px] md:pb-4 lg:pt-[108px] xl:min-h-[324px] xl:pb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between md:gap-4 xl:gap-8">
            <div className="relative z-20 min-w-0 flex-1 md:max-w-[54%] xl:max-w-[49%]">
              <motion.span
                {...textEntrance(0)}
                className="inline-flex h-[28px] items-center rounded-full bg-[#FFE3B8] px-[14px] text-[12px] font-extrabold uppercase tracking-[0.04em] text-[#E8590C] sm:h-[30px] sm:text-[12.5px]"
              >
                TUTORIALS
              </motion.span>

              <motion.h1
                {...textEntrance(0.08)}
                className="uc-hero-h1 mt-[20px] font-display font-extrabold tracking-[-0.025em] text-[#15183A] md:mt-[28px]"
              >
                <span className="block">Step-by-Step</span>
                <span className="block min-[360px]:whitespace-nowrap">
                  1Grow{" "}
                  <span className="relative inline-block pb-1.5 text-[#FF5A1F] sm:pb-2">
                    Tutorials
                    <OrangeSquiggleUnderline />
                  </span>
                </span>
              </motion.h1>

              <motion.p
                {...textEntrance(0.16)}
                className="mt-[16px] max-w-[34rem] text-[16px] font-medium leading-[1.4] text-[#4B5068] sm:text-[clamp(17px,1.4vw,20px)] sm:leading-[1.35] md:mt-[24px]"
              >
                Step-by-step guides to help you master every feature of 1Grow.
                Follow along at your own pace.
              </motion.p>

              {/* Search input styled in /use-cases palette */}
              <motion.div {...textEntrance(0.22)} className="mt-6 max-w-md">
                <label htmlFor="tutorial-search" className="sr-only">
                  Search tutorials
                </label>
                <div className="relative flex items-center">
                  <Search
                    className="pointer-events-none absolute left-4 size-4 text-[#FF5A1F]"
                    aria-hidden="true"
                  />
                  <input
                    id="tutorial-search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search tutorials..."
                    className="h-12 w-full rounded-full border border-white bg-[#FFFAF7] pl-11 pr-5 text-[14.5px] font-medium text-[#15183A] placeholder:text-[#6B7088] shadow-[0_12px_30px_-18px_rgba(150,100,70,0.35)] transition-all focus:border-[#FF5A1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#FF5A1F]/25"
                  />
                </div>
              </motion.div>
            </div>

            {/* Right mascot artwork */}
            <div className="relative z-10 mx-auto mt-9 w-full max-w-[420px] shrink-0 sm:mt-10 md:mx-0 md:mt-0 md:w-[40vw] md:max-w-none lg:w-[44vw] xl:w-[min(37vw,620px)] xl:mr-[clamp(16px,5.2vw,84px)]">
              <UseCasesMascotArt variant="tutorials" />
            </div>
          </div>
        </div>

        {/* Category Selector Row */}
        <div className="mt-6 md:mt-[28px]">
          <div className="uc-selector-scroll uc-mobile-edge-fade -mx-4 overflow-x-auto scroll-pl-4 px-4 pb-3 pt-1 sm:-mx-8 sm:scroll-pl-8 sm:px-8 md:mx-0 md:overflow-visible md:px-0 md:pb-4">
            <div
              role="tablist"
              aria-label="Tutorial categories"
              className="flex w-max items-stretch gap-2.5 sm:gap-3 md:grid md:w-full md:auto-rows-fr md:grid-cols-4 md:gap-2 lg:gap-3 xl:gap-[clamp(14px,1.2%,20px)]"
            >
              {tabs.map((tab, index) => {
                const isSelected = tab.id === activeId;
                const Icon = tab.icon;
                const tabTheme =
                  useCaseCategories.find((c) => c.id === tab.themeSourceId)
                    ?.theme ?? activeTheme;

                return (
                  <motion.div
                    key={tab.id}
                    initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.36,
                      delay: reducedMotion ? 0 : 0.18 + index * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="relative flex h-full shrink-0 snap-start md:shrink"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-controls="tut-detail-panel"
                      onClick={() => setActiveId(tab.id)}
                      className={cn(
                        "uc-selector-card uc-hover-lift group relative flex h-full w-[224px] min-h-[64px] cursor-pointer items-center overflow-visible rounded-[20px] border border-white bg-[#FFFAF7] text-left shadow-[0_12px_30px_-18px_rgba(150,100,70,0.35)] transition-transform duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--uc-accent)] focus-visible:ring-offset-[3px] focus-visible:ring-offset-[#FFF4EE] sm:w-[240px] sm:min-h-[68px] md:w-full md:min-h-[70px] md:rounded-[24px] xl:min-h-[112px] xl:rounded-[7.9cqw]",
                        isSelected && "z-10"
                      )}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="tut-selector-active-outline"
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

                      {isSelected && (
                        <motion.span
                          layoutId="tut-selector-pointer-triangle"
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

                      <div className="relative z-10 flex h-full w-full items-center gap-2.5 px-3 py-2.5 lg:px-3.5 xl:py-[4.2cqw] xl:pl-[26.5cqw] xl:pr-[7.5cqw]">
                        <span
                          aria-hidden="true"
                          className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[10px] transition-colors duration-200 xl:absolute xl:left-[7.9cqw] xl:top-1/2 xl:h-[14.7cqw] xl:w-[14.7cqw] xl:-translate-y-1/2 xl:rounded-[4.2cqw]"
                          style={{
                            backgroundColor: isSelected
                              ? "rgba(255,255,255,0.88)"
                              : `${tabTheme.accent}14`,
                            color: tabTheme.accent,
                          }}
                        >
                          <Icon
                            className="h-[18px] w-[18px] xl:h-[7.6cqw] xl:w-[7.6cqw]"
                            strokeWidth={1.8}
                          />
                        </span>

                        <div className="min-w-0 flex-1">
                          <span className="block text-[13px] font-extrabold leading-[1.15] text-[#15183A] sm:text-[13.5px] lg:text-[14.5px] xl:text-[max(16px,5.2cqw)] xl:tracking-[-0.015em]">
                            {tab.label}
                          </span>
                          <span className="hidden xl:mt-[1.4cqw] xl:line-clamp-2 xl:block xl:text-[max(12.5px,3.9cqw)] xl:font-medium xl:leading-[1.32] xl:text-[#4B5068]">
                            {tab.shortDescription}
                          </span>
                        </div>
                      </div>
                    </button>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Detail Panel */}
        <div
          id="tut-detail-panel"
          role="tabpanel"
          className="uc-detail-panel relative mt-5 rounded-[clamp(24px,3.3vw,48px)] border border-white p-4 shadow-[0_24px_60px_-28px_rgba(130,85,60,0.22)] sm:p-[22px] md:mt-[28px] md:min-h-[520px] md:p-[28px] xl:min-h-[388px] xl:p-[36px]"
          style={{
            background: `linear-gradient(135deg, ${activeTheme.panelBgFrom} 0%, ${activeTheme.panelBgTo} 100%)`,
          }}
        >
          {/* Top-right decorative blob */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]"
          >
            <div
              className="absolute -right-14 -top-14 h-44 w-44 rounded-full opacity-45 transition-colors duration-300 sm:-right-20 sm:-top-20 sm:h-60 sm:w-60 md:-right-24 md:-top-24 md:h-72 md:w-72"
              style={{ backgroundColor: "var(--uc-blob)" }}
            />
          </div>

          <div className="relative z-10 flex flex-col md:grid md:grid-cols-[38%_minmax(0,1fr)] md:items-start md:gap-x-[28px] xl:grid-cols-[31%_1px_minmax(0,1fr)] xl:items-stretch xl:gap-x-[36px]">
            {/* Left column */}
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
                  <ActiveTabIcon
                    className="h-[14px] w-[14px] shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span>{activeTab.label}</span>
                </span>

                <h2 className="mt-4 font-display text-[26px] font-extrabold leading-[1.1] tracking-[-0.02em] text-[#15183A] sm:mt-[18px] sm:text-[28px] md:text-[clamp(24px,9.2cqw,32px)] xl:text-[max(28px,7.8cqw)]">
                  {activeTab.headingLines.map((line) => (
                    <span key={line} className="block xl:whitespace-nowrap">
                      {line}
                    </span>
                  ))}
                </h2>

                <p className="mt-3 text-[15px] font-medium leading-[1.5] text-[#3A3F58] sm:mt-[14px] md:text-[max(15px,3.7cqw)] xl:max-w-[57cqw] xl:leading-[1.45]">
                  {activeTab.description}
                </p>
              </div>

              <IllustrationStage
                category={themeCategory}
                reducedMotion={reducedMotion}
              />
            </div>

            {/* Vertical divider */}
            <div
              aria-hidden="true"
              className="hidden w-px self-stretch bg-[#EADFD8] xl:block"
            />

            {/* Right column */}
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
                <span>Guided Walkthroughs</span>
              </span>

              {filteredTutorials.length > 0 ? (
                <div className="mt-[12px] grid grid-cols-1 gap-[12px] xl:grid-cols-2 xl:gap-[14px]">
                  {filteredTutorials.map((tutorial, idx) => {
                    const itemStyle = getItemStyle(idx);
                    const isOddLast =
                      filteredTutorials.length % 2 === 1 &&
                      idx === filteredTutorials.length - 1;

                    return (
                      <article
                        key={tutorial.slug}
                        style={
                          {
                            "--uc-item-accent": itemStyle.accent,
                            "--uc-item-border": `${itemStyle.accent}99`,
                          } as React.CSSProperties
                        }
                        className={cn(
                          "uc-item-card uc-hover-lift group relative flex min-h-[104px] items-center gap-[clamp(10px,3cqw,18px)] rounded-[20px] border border-[#F3E6DE] bg-white p-3.5 shadow-[0_10px_24px_-16px_rgba(120,80,55,0.22)] transition-all duration-200 focus-within:ring-2 focus-within:ring-[var(--uc-accent)] focus-within:ring-offset-2 focus-within:ring-offset-white sm:rounded-[22px] sm:py-4 sm:pl-[clamp(12px,3cqw,16px)] sm:pr-[clamp(14px,4cqw,20px)]",
                          isOddLast && "xl:col-span-2"
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className="flex h-[clamp(48px,17cqw,72px)] w-[clamp(48px,17cqw,72px)] shrink-0 items-center justify-center rounded-[clamp(12px,4.5cqw,18px)]"
                          style={{ backgroundColor: itemStyle.plate }}
                        >
                          <BookOpen
                            className="h-[clamp(22px,8cqw,32px)] w-[clamp(22px,8cqw,32px)]"
                            style={{ color: itemStyle.iconColor }}
                            strokeWidth={1.8}
                          />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="mb-1 flex flex-wrap items-center gap-1.5">
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 text-[10.5px] font-bold capitalize",
                                difficultyStyles[tutorial.difficulty]
                              )}
                            >
                              {tutorial.difficulty}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#6B7088]">
                              <Clock className="size-3" aria-hidden="true" />
                              {tutorial.estimatedTime} · {tutorial.steps.length} steps
                            </span>
                          </div>

                          <h3 className="text-[clamp(15.5px,4.2cqw,18px)] font-extrabold leading-[1.2] tracking-[-0.015em] text-[#15183A]">
                            <Link
                              href={`/tutorials/${tutorial.slug}`}
                              className="after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none"
                            >
                              {tutorial.title}
                            </Link>
                          </h3>
                          <p className="mt-1 line-clamp-2 text-[clamp(13px,3.2cqw,14px)] font-medium leading-[1.4] text-[#4B5068]">
                            {tutorial.description}
                          </p>
                        </div>

                        <span
                          aria-hidden="true"
                          className="uc-item-arrow-circle flex h-[clamp(30px,7.2cqw,34px)] w-[clamp(30px,7.2cqw,34px)] shrink-0 items-center justify-center rounded-full border-[1.5px] bg-white transition-all duration-200"
                        >
                          <ArrowRight
                            className="uc-arrow-nudge h-4 w-4 transition-transform duration-200"
                            strokeWidth={2.2}
                          />
                        </span>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-4 rounded-[22px] border border-[#F3E6DE] bg-white/80 p-8 text-center">
                  <p className="font-display text-base font-bold text-[#15183A]">
                    No tutorials match &ldquo;{query}&rdquo;.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setActiveId("All");
                    }}
                    className="mt-3 inline-flex h-9 items-center rounded-full bg-[#FFE3B8] px-4 text-xs font-extrabold text-[#E8590C] hover:bg-[#FFD699]"
                  >
                    Reset filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
