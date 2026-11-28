"use client";

import { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useInView,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { ArrowRight, Tag } from "lucide-react";
import { personaPlans } from "@/data/pricing";
import { cn } from "@/lib/utils";
import { WalletCard } from "./WalletCard";
import {
  PRICING_WALLETS_COPY,
  PRICING_WALLETS_ROUTES,
  PRICING_WALLET_CONFIG,
} from "./pricingWalletConfig";
import "./pricing-wallets.css";

interface PricingWalletsSectionProps {
  className?: string;
}

const textVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      delay,
      ease: PRICING_WALLET_CONFIG.entrance.ease,
    },
  }),
};

const reducedTextVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2, ease: "easeOut" },
  },
};

export function PricingWalletsSection({
  className,
}: PricingWalletsSectionProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  const shouldReduceMotion = Boolean(useReducedMotion());
  const isInView = useInView(stageRef, {
    once: true,
    amount: PRICING_WALLET_CONFIG.entrance.viewportAmount,
  });

  const activeTextVariants = shouldReduceMotion
    ? reducedTextVariants
    : textVariants;

  return (
    <section
      id="pricing"
      aria-labelledby="pricing-wallets-heading"
      style={{
        background: "linear-gradient(180deg, #FFF1EC 0%, #FFFFFF 100%)",
      }}
      className={cn(
        "relative isolate scroll-mt-28 overflow-hidden pt-24 pb-20 lg:pt-28 lg:pb-28",
        className
      )}
    >
      {/* Decorative soft blobs & bottom-left wave */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -right-24 -top-24 size-[420px] rounded-full bg-[#E4D9FF]/50 blur-3xl sm:size-[520px]" />
        <div className="absolute -right-20 bottom-10 size-[400px] rounded-full bg-[#FFD9C7]/50 blur-3xl sm:size-[480px]" />
        <svg
          viewBox="0 0 640 320"
          fill="none"
          className="absolute -bottom-8 -left-20 h-[220px] w-[460px] opacity-60 sm:h-[280px] sm:w-[600px]"
        >
          <path
            d="M-40 180C70 90 180 60 310 120C440 180 540 150 620 260L620 340L-40 340Z"
            fill="#FFE4D6"
          />
        </svg>
      </div>

      {/* Stage container (max-w-1280px, full-width 3 wallet columns on desktop) */}
      <div
        ref={stageRef}
        className="pricing-wallets-stage relative mx-auto max-w-[1280px] px-6"
      >
        {/* TOP ZONE: Text column */}
        <div className="relative z-20">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: true,
              amount: PRICING_WALLET_CONFIG.entrance.viewportAmount,
            }}
            className="w-full max-w-2xl lg:w-[38%] lg:max-w-[410px]"
          >
            {/* 1. Pill badge */}
            <motion.div custom={0} variants={activeTextVariants}>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#FFE9DC] px-4 py-2 text-sm font-semibold text-[#0F172A]">
                <Tag
                  className="size-4 text-[#FF5A1F]"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>{PRICING_WALLETS_COPY.badge}</span>
              </span>
            </motion.div>

            {/* 2. Two-line H2 (page already has an h1) */}
            <motion.h2
              id="pricing-wallets-heading"
              custom={PRICING_WALLET_CONFIG.entrance.textStaggerSec}
              variants={activeTextVariants}
              style={{ fontSize: "clamp(2.25rem, 3.5vw, 3.25rem)" }}
              className="mt-5 font-display font-extrabold leading-[1.05] tracking-tight text-[#0F172A]"
            >
              <span className="block">{PRICING_WALLETS_COPY.headlineLine1}</span>
              <span className="block">
                {PRICING_WALLETS_COPY.headlineAccentPrefix}{" "}
                <span className="relative inline-block pb-2.5 text-[#FF5A1F]">
                  {PRICING_WALLETS_COPY.headlineAccentWord}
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
                        shouldReduceMotion
                          ? { pathLength: 1 }
                          : { pathLength: 0 }
                      }
                      whileInView={{ pathLength: 1 }}
                      viewport={{
                        once: true,
                        amount: PRICING_WALLET_CONFIG.entrance.viewportAmount,
                      }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : {
                              duration:
                                PRICING_WALLET_CONFIG.entrance
                                  .underlineDurationSec,
                              delay:
                                PRICING_WALLET_CONFIG.entrance
                                  .underlineDelaySec,
                              ease: PRICING_WALLET_CONFIG.entrance.ease,
                            }
                      }
                    />
                  </svg>
                </span>
              </span>
            </motion.h2>

            {/* 3. Paragraph */}
            <motion.p
              custom={PRICING_WALLET_CONFIG.entrance.textStaggerSec * 2}
              variants={activeTextVariants}
              className="mt-5 max-w-[30rem] text-xl font-medium leading-relaxed text-[#475569]"
            >
              {PRICING_WALLETS_COPY.description}
            </motion.p>

            {/* 4. Outline Compare Plans CTA */}
            <motion.div
              custom={PRICING_WALLET_CONFIG.entrance.textStaggerSec * 3}
              variants={activeTextVariants}
              className="mt-7"
            >
              <Link
                href={PRICING_WALLETS_ROUTES.comparePlans}
                className="group/compare inline-flex h-14 w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#FF5A1F] bg-white px-8 text-base font-bold text-[#FF5A1F] transition-colors hover:bg-[#FFF1EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 md:w-auto"
              >
                <span>{PRICING_WALLETS_COPY.comparePlansCta}</span>
                <ArrowRight
                  className="size-4.5 transition-transform duration-200 group-hover/compare:translate-x-[3px]"
                  aria-hidden="true"
                />
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* BOTTOM ZONE: 3 equal wallets on >= lg (Solo/Business/Scale); 1 column < lg (Business/Solo/Scale) */}
        <div className="relative z-20 mt-10 grid grid-cols-1 items-end gap-8 lg:mt-12 lg:grid-cols-3 lg:gap-5 xl:gap-6">
          {personaPlans.map((plan, index) => {
            const mobileOrderClass =
              plan.id === "business"
                ? "order-1 lg:order-none"
                : plan.id === "solo"
                  ? "order-2 lg:order-none"
                  : "order-3 lg:order-none";

            return (
              <WalletCard
                key={plan.id}
                plan={plan}
                index={index}
                isInView={isInView}
                shouldReduceMotion={shouldReduceMotion}
                mobileOrderClass={mobileOrderClass}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
