"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowRight, Check, Tag } from "lucide-react";
import { Container } from "@/components/layout/container";
import { personaPlans } from "@/data/pricing";
import { cn } from "@/lib/utils";
import { PricingPreviewStack } from "./PricingPreviewStack";
import {
  PRICING_PREVIEW_COPY,
  PRICING_PREVIEW_ROUTE,
} from "./pricingPreviewConfig";

interface PricingPreviewSectionProps {
  className?: string;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      delay,
      ease: EASE_OUT,
    },
  }),
};

const reducedItemVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2, ease: "easeOut" },
  },
};

export function PricingPreviewSection({
  className,
}: PricingPreviewSectionProps) {
  const shouldReduceMotion = Boolean(useReducedMotion());

  const activeVariants = shouldReduceMotion ? reducedItemVariants : itemVariants;

  return (
    <section
      id="pricing-preview"
      aria-labelledby="pricing-preview-heading"
      className={cn(
        "relative isolate scroll-mt-24 overflow-hidden bg-[#FFF5EE] py-20 lg:py-28",
        className
      )}
    >
      {/* Decorative soft organic peach blobs (#FFE8DA at ~60% opacity) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <svg
          viewBox="0 0 720 520"
          fill="none"
          className="absolute -left-28 -top-24 h-[380px] w-[540px] opacity-60 sm:h-[460px] sm:w-[680px]"
        >
          <path
            d="M-60 -40C90 -60 290 -10 410 75C530 160 660 220 620 330C580 440 390 480 220 445C50 410 -90 300 -100 155C-110 10 -60 -40 -60 -40Z"
            fill="#FFE8DA"
          />
        </svg>

        <svg
          viewBox="0 0 720 520"
          fill="none"
          className="absolute -bottom-28 -right-28 h-[380px] w-[540px] opacity-60 sm:h-[480px] sm:w-[700px]"
        >
          <path
            d="M140 160C250 50 470 10 610 85C750 160 760 360 660 455C560 550 320 530 180 445C40 360 30 270 140 160Z"
            fill="#FFE8DA"
          />
        </svg>
      </div>

      <Container className="relative z-10 lg:px-10 xl:px-14">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left column (5/12 on desktop): Copy, checklist & CTAs */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            className="mx-auto w-full max-w-2xl text-left lg:col-span-5 lg:mx-0 lg:max-w-none"
          >
            {/* 1. Pill badge */}
            <motion.div custom={0} variants={activeVariants}>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#FFE9DC] px-4 py-2 text-sm font-semibold text-[#0F172A]">
                <Tag
                  className="size-4 text-[#FF5A1F]"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>{PRICING_PREVIEW_COPY.badge}</span>
              </span>
            </motion.div>

            {/* 2. Two-line H2 (page already has an h1) */}
            <motion.h2
              id="pricing-preview-heading"
              custom={0.08}
              variants={activeVariants}
              style={{ fontSize: "clamp(2.25rem, 4.2vw, 3.75rem)" }}
              className="mt-5 font-display font-extrabold leading-[1.05] tracking-tight text-[#0F172A]"
            >
              <span className="block">{PRICING_PREVIEW_COPY.headlineStart}</span>
              <span className="block">
                {PRICING_PREVIEW_COPY.headlineAccentPrefix}{" "}
                <span className="relative inline-block pb-2.5">
                  <span className="bg-gradient-to-r from-[#FF5A1F] to-[#E54812] bg-clip-text text-transparent">
                    {PRICING_PREVIEW_COPY.headlineAccentWord}
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 220 18"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-0.5 left-0 h-3.5 w-full text-[#FF5A1F]"
                  >
                    <motion.path
                      d="M3 10.5C34 4.2 66 14 100 8.2C134 2.6 170 13.5 217 6.5"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                      initial={
                        shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }
                      }
                      whileInView={{ pathLength: 1 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : {
                              duration: 0.8,
                              delay: 0.3,
                              ease: EASE_OUT,
                            }
                      }
                    />
                  </svg>
                </span>
              </span>
            </motion.h2>

            {/* 3. Paragraph */}
            <motion.p
              custom={0.16}
              variants={activeVariants}
              className="mt-5 max-w-[34rem] text-xl font-medium leading-relaxed text-[#475569]"
            >
              {PRICING_PREVIEW_COPY.description}
            </motion.p>

            {/* 4. Checklist */}
            <ul className="mt-7 space-y-3.5">
              {PRICING_PREVIEW_COPY.checklist.map((item, idx) => {
                const rowDelay = 0.24 + idx * 0.08;
                return (
                  <motion.li
                    key={item}
                    custom={rowDelay}
                    variants={activeVariants}
                    className="flex items-center gap-3.5 text-lg font-medium text-[#0F172A]"
                  >
                    <motion.span
                      aria-hidden="true"
                      initial={
                        shouldReduceMotion ? { scale: 1 } : { scale: 0.6 }
                      }
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : {
                              duration: 0.35,
                              delay: rowDelay + 0.08,
                              ease: EASE_OUT,
                            }
                      }
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-[#E8F8EE] text-[#16A34A]"
                    >
                      <Check className="size-4.5" strokeWidth={2.75} />
                    </motion.span>
                    <span>{item}</span>
                  </motion.li>
                );
              })}
            </ul>

            {/* 5. CTA Button Row */}
            <motion.div
              custom={0.48}
              variants={activeVariants}
              className="mt-9 flex flex-col items-center gap-5 md:flex-row md:gap-7"
            >
              <Link
                href={PRICING_PREVIEW_ROUTE}
                className="group/btn inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-full bg-[#FF5A1F] px-9 text-base font-bold text-white shadow-[0_14px_30px_-10px_rgba(255,90,31,0.6)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EA4D14] hover:shadow-[0_18px_36px_-10px_rgba(255,90,31,0.72)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 md:w-auto"
              >
                <span>{PRICING_PREVIEW_COPY.primaryCta}</span>
                <ArrowRight
                  className="size-5 transition-transform duration-200 group-hover/btn:translate-x-[3px]"
                  aria-hidden="true"
                />
              </Link>

              <Link
                href={PRICING_PREVIEW_ROUTE}
                className="inline-flex items-center justify-center rounded-sm text-base font-semibold text-[#0F172A] underline decoration-[#0F172A] decoration-2 underline-offset-[6px] transition-colors hover:text-[#FF5A1F] hover:decoration-[#FF5A1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-4"
              >
                {PRICING_PREVIEW_COPY.secondaryCta}
              </Link>
            </motion.div>
          </motion.div>

          {/* Right column (7/12 on desktop): Overlapped 3-card teaser stack */}
          <div className="w-full lg:col-span-7">
            <PricingPreviewStack plans={personaPlans} />
          </div>
        </div>
      </Container>
    </section>
  );
}
