"use client";

import { useEffect, useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Camera,
  GraduationCap,
  Heart,
  Music,
  Package,
  PartyPopper,
  Sparkles,
  Swords,
  Waves,
  type LucideIcon,
} from "lucide-react";
import "@/components/use-cases/use-cases.css";
import { cn } from "@/lib/utils";
import { OrangeSquiggleUnderline } from "@/components/use-cases/OrangeSquiggleUnderline";
import { UseCasesMascotArt } from "@/components/use-cases/UseCasesMascotArt";
import { PeachBackdrop } from "@/components/features/PeachBackdrop";

type SolutionGroup = "all" | "training" | "rental" | "events";

interface SolutionItem {
  slug: string;
  name: string;
  description: string;
  group: Exclude<SolutionGroup, "all">;
  groupLabel: string;
  icon: LucideIcon;
  accent: string;
  iconBg: string;
  border: string;
}

const SOLUTIONS: SolutionItem[] = [
  {
    slug: "dance-academy",
    name: "Dance Academy",
    description:
      "Manage students, batches, attendance, and recitals for Bharatanatyam, Kuchipudi, and contemporary dance schools.",
    group: "training",
    groupLabel: "Training & Academies",
    icon: GraduationCap,
    accent: "#EA580C",
    iconBg: "#FFEDE2",
    border: "#F8D7C4",
  },
  {
    slug: "music-school",
    name: "Music School",
    description:
      "Schedule vocal and instrumental classes, track student progress, and manage exam preparations efficiently.",
    group: "training",
    groupLabel: "Training & Academies",
    icon: Music,
    accent: "#7C3AED",
    iconBg: "#F3EAFF",
    border: "#E1D2FA",
  },
  {
    slug: "tuition-centre",
    name: "Tuition Centre",
    description:
      "Handle batch scheduling, fee collection, and parent notifications for academic coaching centres of all sizes.",
    group: "training",
    groupLabel: "Training & Academies",
    icon: BookOpen,
    accent: "#0D9488",
    iconBg: "#E2F7F4",
    border: "#C3ECE6",
  },
  {
    slug: "swimming-academy",
    name: "Swimming Academy",
    description:
      "Track pool schedules, instructor availability, and swimmer progress across age groups and skill levels.",
    group: "training",
    groupLabel: "Training & Academies",
    icon: Waves,
    accent: "#0284C7",
    iconBg: "#E3F5FF",
    border: "#C6E7FA",
  },
  {
    slug: "yoga-studio",
    name: "Yoga Studio",
    description:
      "Manage class schedules, instructor assignments, and wellness program tracking for studios and wellness centres.",
    group: "training",
    groupLabel: "Training & Academies",
    icon: Heart,
    accent: "#E11D48",
    iconBg: "#FFE8EE",
    border: "#FAD0DA",
  },
  {
    slug: "martial-arts",
    name: "Martial Arts",
    description:
      "Track belt progress, attendance, and competition schedules for karate, taekwondo, and kalaripayattu schools.",
    group: "training",
    groupLabel: "Training & Academies",
    icon: Swords,
    accent: "#EA580C",
    iconBg: "#FFEDE2",
    border: "#F8D7C4",
  },
  {
    slug: "rental-business",
    name: "Rental Business",
    description:
      "Manage inventory, bookings, dispatch, returns, and damage assessment for any rental business operation.",
    group: "rental",
    groupLabel: "Rentals & Media",
    icon: Package,
    accent: "#0284C7",
    iconBg: "#E3F5FF",
    border: "#C6E7FA",
  },
  {
    slug: "event-company",
    name: "Event Company",
    description:
      "Handle event planning, quotations, budgets, team assignments, and closure reports end to end.",
    group: "events",
    groupLabel: "Events & Weddings",
    icon: PartyPopper,
    accent: "#E11D48",
    iconBg: "#FFE8EE",
    border: "#FAD0DA",
  },
  {
    slug: "wedding-planner",
    name: "Wedding Planner",
    description:
      "Manage wedding event timelines, vendor coordination, budgets, and client communications seamlessly.",
    group: "events",
    groupLabel: "Events & Weddings",
    icon: Heart,
    accent: "#7C3AED",
    iconBg: "#F3EAFF",
    border: "#E1D2FA",
  },
  {
    slug: "photography-studio",
    name: "Photography Studio",
    description:
      "Track bookings, equipment, shoots, editing workflows, and client deliveries from one dashboard.",
    group: "rental",
    groupLabel: "Rentals & Media",
    icon: Camera,
    accent: "#0D9488",
    iconBg: "#E2F7F4",
    border: "#C3ECE6",
  },
];

const FILTER_TABS: { id: SolutionGroup; label: string }[] = [
  { id: "all", label: "All Solutions" },
  { id: "training", label: "Training & Academies" },
  { id: "rental", label: "Rentals & Media" },
  { id: "events", label: "Events & Weddings" },
];

/**
 * Solutions experience following the /features, /use-cases, and /tutorials
 * design system: warm peach wash, Outfit display typography, mascot hero,
 * pill category filters, and themed bento cards with preserved anchor links.
 */
export function SolutionsExperience() {
  const reducedMotion = Boolean(useReducedMotion());
  const [activeGroup, setActiveGroup] = useState<SolutionGroup>("all");
  const [highlightedSlug, setHighlightedSlug] = useState<string | null>(null);

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash && SOLUTIONS.some((s) => s.slug === hash)) {
        setActiveGroup("all");
        setHighlightedSlug(hash);
      } else {
        setHighlightedSlug(null);
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  const visibleSolutions = useMemo(() => {
    if (activeGroup === "all") return SOLUTIONS;
    return SOLUTIONS.filter((s) => s.group === activeGroup);
  }, [activeGroup]);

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

  return (
    <main className="relative flex-1 overflow-x-clip bg-[#FFF4EE] pb-16 sm:pb-20 xl:pb-24">
      <PeachBackdrop />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-8 lg:px-12 xl:px-[60px]">
        {/* Hero */}
        <div className="relative isolate z-10 pt-[88px] pb-3 md:pt-[104px] md:pb-4 lg:pt-[108px] xl:min-h-[324px] xl:pb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between md:gap-4 xl:gap-8">
            <div className="relative z-20 min-w-0 flex-1 md:max-w-[54%] xl:max-w-[49%]">
              <motion.span
                {...textEntrance(0)}
                className="inline-flex h-[28px] items-center rounded-full bg-[#FFE3B8] px-[14px] text-[12px] font-extrabold uppercase tracking-[0.04em] text-[#E8590C] sm:h-[30px] sm:text-[12.5px]"
              >
                SOLUTIONS
              </motion.span>

              <motion.h1
                {...textEntrance(0.08)}
                className="uc-hero-h1 mt-[20px] font-display font-extrabold tracking-[-0.025em] text-[#15183A] md:mt-[28px]"
              >
                <span className="block">Industry Solutions</span>
                <span className="block min-[360px]:whitespace-nowrap">
                  for{" "}
                  <span className="text-[#FF5A1F]">
                    Every{" "}
                    <span className="relative inline-block pb-1.5 sm:pb-2">
                      Business
                      <OrangeSquiggleUnderline />
                    </span>
                  </span>
                </span>
              </motion.h1>

              <motion.p
                {...textEntrance(0.16)}
                className="mt-[16px] max-w-[34rem] text-[16px] font-medium leading-[1.4] text-[#4B5068] sm:text-[clamp(17px,1.4vw,20px)] sm:leading-[1.35] md:mt-[24px]"
              >
                Purpose-built for your specific business. Each solution
                addresses industry-specific workflows, common challenges, and
                feature requirements.
              </motion.p>

              <motion.div
                {...textEntrance(0.22)}
                className="mt-6 flex flex-wrap items-center gap-3"
              >
                <Link
                  href="/wishlist"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#FF5A1F] px-6 text-[14.5px] font-bold text-white shadow-[0_14px_28px_-14px_rgba(255,90,31,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E8590C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF4EE]"
                >
                  <Sparkles className="size-4" aria-hidden="true" />
                  Join Wishlist
                </Link>
                <Link
                  href="/use-cases"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-[#F3E6DE] bg-white px-5 text-[14.5px] font-bold text-[#15183A] shadow-[0_10px_24px_-16px_rgba(120,80,55,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FF5A1F]/40 hover:text-[#FF5A1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF4EE]"
                >
                  Explore Use Cases
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </motion.div>
            </div>

            <div className="relative z-10 mx-auto mt-9 w-full max-w-[420px] shrink-0 sm:mt-10 md:mx-0 md:mt-0 md:w-[40vw] md:max-w-none lg:w-[44vw] xl:w-[min(37vw,620px)] xl:mr-[clamp(16px,5.2vw,84px)]">
              <UseCasesMascotArt variant="solutions" />
            </div>
          </div>
        </div>

        {/* Filter Row matching /features & /tutorials selector pills */}
        <div
          role="tablist"
          aria-label="Filter solutions by industry"
          className="mt-6 flex flex-wrap items-center gap-2.5 md:mt-8"
        >
          {FILTER_TABS.map((tab) => {
            const isSelected = activeGroup === tab.id;
            const count =
              tab.id === "all"
                ? SOLUTIONS.length
                : SOLUTIONS.filter((s) => s.group === tab.id).length;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveGroup(tab.id)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[13.5px] font-bold transition-all duration-200 sm:px-5 sm:py-2.5 sm:text-[14px]",
                  isSelected
                    ? "border-[#FF5A1F] bg-[#FF5A1F] text-white shadow-[0_12px_24px_-12px_rgba(255,90,31,0.6)]"
                    : "border-[#F3E6DE] bg-white text-[#4B5068] shadow-[0_8px_20px_-14px_rgba(120,80,55,0.2)] hover:border-[#FF5A1F]/40 hover:text-[#15183A]"
                )}
              >
                <span>{tab.label}</span>
                <span
                  className={cn(
                    "inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11.5px] font-extrabold",
                    isSelected
                      ? "bg-white/25 text-white"
                      : "bg-[#FFF4EE] text-[#E8590C]"
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main Themed Panel */}
        <section
          aria-label="Industry solutions directory"
          className="relative mt-5 rounded-[clamp(24px,3.3vw,48px)] border border-white p-4 shadow-[0_24px_60px_-28px_rgba(130,85,60,0.22)] sm:p-[22px] md:mt-[24px] md:p-[28px] xl:p-[36px]"
          style={{
            background:
              "linear-gradient(135deg, #FFFBF8 0%, #FFEFE5 55%, #FFE7D9 100%)",
          }}
        >
          {/* Ambient corner blob */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
          >
            <div className="absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#FFE1CE] opacity-55 sm:-right-20 sm:-top-20 sm:h-60 sm:w-60 md:-right-24 md:-top-24 md:h-72 md:w-72" />
          </div>

          <div className="relative z-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {visibleSolutions.map((s, idx) => {
              const Icon = s.icon;
              const isHighlighted = highlightedSlug === s.slug;

              return (
                <motion.div
                  key={s.slug}
                  id={s.slug}
                  initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.32,
                    delay: reducedMotion ? 0 : Math.min(idx * 0.04, 0.28),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="scroll-mt-28"
                >
                  <a
                    href={`/solutions#${s.slug}`}
                    onClick={() => setHighlightedSlug(s.slug)}
                    aria-label={`1Grow for ${s.name}`}
                    style={
                      {
                        "--uc-item-border": s.border,
                        "--uc-item-accent": s.accent,
                        borderColor: isHighlighted ? s.accent : s.border,
                      } as CSSProperties
                    }
                    className={cn(
                      "uc-item-card uc-hover-lift group flex h-full flex-col rounded-[24px] border bg-white p-6 shadow-[0_12px_30px_-18px_rgba(120,80,55,0.2)] transition-all duration-200",
                      isHighlighted && "ring-2 ring-offset-2 ring-offset-[#FFF4EE]"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div
                        className="grid size-12 shrink-0 place-items-center rounded-2xl"
                        style={{
                          backgroundColor: s.iconBg,
                          color: s.accent,
                        }}
                      >
                        <Icon className="size-6" aria-hidden="true" />
                      </div>
                      <span
                        className="rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.02em]"
                        style={{
                          backgroundColor: s.iconBg,
                          color: s.accent,
                        }}
                      >
                        {s.groupLabel}
                      </span>
                    </div>

                    <h2 className="mt-5 font-display text-[20px] font-extrabold tracking-[-0.015em] text-[#15183A]">
                      {s.name}
                    </h2>

                    <p className="mt-2.5 flex-1 text-[14.5px] font-medium leading-[1.55] text-[#4B5068]">
                      {s.description}
                    </p>

                    <div className="mt-5 flex items-center justify-between pt-3 border-t border-[#F6ECE6]">
                      <span
                        className="text-[13px] font-bold"
                        style={{ color: s.accent }}
                      >
                        1Grow for {s.name}
                      </span>
                      <span className="uc-item-arrow-circle flex size-8 items-center justify-center rounded-full border transition-colors duration-200">
                        <ArrowRight
                          className="uc-arrow-nudge size-4 transition-transform duration-200"
                          aria-hidden="true"
                        />
                      </span>
                    </div>
                  </a>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
