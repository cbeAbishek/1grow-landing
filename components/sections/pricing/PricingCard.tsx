"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  motion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  Check,
  Crown,
  Settings,
  TrendingUp,
} from "lucide-react";
import {
  calculateEffectiveMonthlyPrice,
  type BillingPeriod,
  type PricingPersona,
} from "@/data/pricing";
import { cn } from "@/lib/utils";
import { PLAN_VISUAL_META, type PlanVisualId } from "./pricingConfig";

export type ViewportTier = "mobile" | "md" | "lg" | null;

export interface PricingCardStackPreset {
  initialXPercent: number;
  initialY: number;
  initialRotate: number;
  initialScale: number;
  initialOpacity: number;
  restingRotate: number;
  finalScale: number;
  zIndexClass: string;
}

export interface InnerRevealConfig {
  start: number;
  end: number;
  itemStaggerSpan: number;
  itemDurationSpan: number;
  yOffsetPx: number;
}

interface PricingCardProps {
  plan: PricingPersona;
  billingPeriod: BillingPeriod;
  tier: ViewportTier;
  smoothProgress: MotionValue<number>;
  cardProgress: MotionValue<number>;
  preset: PricingCardStackPreset;
  mdScaleFactor: number;
  innerReveal: InnerRevealConfig;
  isInteractive: boolean;
  isAnimating: boolean;
  mobileOrderClass: string;
  mobileIndex: number;
  mobileStaggerSec: number;
  shouldReduceMotion: boolean;
}

interface InnerRevealItemProps {
  index: number;
  smoothProgress: MotionValue<number>;
  innerReveal: InnerRevealConfig;
  enabled: boolean;
  children: ReactNode;
  className?: string;
}

function InnerRevealItem({
  index,
  smoothProgress,
  innerReveal,
  enabled,
  children,
  className,
}: InnerRevealItemProps) {
  const start = Math.min(
    innerReveal.end - 0.05,
    innerReveal.start + index * innerReveal.itemStaggerSpan
  );
  const end = Math.min(innerReveal.end, start + innerReveal.itemDurationSpan);

  const opacity = useTransform(smoothProgress, [start, end], [0.35, 1], {
    clamp: true,
  });
  const y = useTransform(
    smoothProgress,
    [start, end],
    [innerReveal.yOffsetPx, 0],
    { clamp: true }
  );

  if (!enabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div className={className} style={{ opacity, y }}>
      {children}
    </motion.div>
  );
}

export function PricingCard({
  plan,
  billingPeriod,
  tier,
  smoothProgress,
  cardProgress,
  preset,
  mdScaleFactor,
  innerReveal,
  isInteractive,
  isAnimating,
  mobileOrderClass,
  mobileIndex,
  mobileStaggerSec,
  shouldReduceMotion,
}: PricingCardProps) {
  const visualId = (
    plan.id === "solo" || plan.id === "business" || plan.id === "complete"
      ? plan.id
      : "solo"
  ) as PlanVisualId;
  const meta = PLAN_VISUAL_META[visualId];
  const isBusiness = visualId === "business";
  const isScale = visualId === "complete";

  const isScrollAnimatedTier =
    (tier === "md" || tier === "lg") && !shouldReduceMotion;
  const isMobileAnimated = tier === "mobile" && !shouldReduceMotion;

  const offsetScale = tier === "md" ? mdScaleFactor : 1;
  const startX = `${preset.initialXPercent * offsetScale}%`;
  const startY = preset.initialY * offsetScale;
  const startRotate = preset.initialRotate * offsetScale;
  const endRotate = tier === "lg" ? preset.restingRotate : 0;

  // Scroll-linked transforms (GPU-only transform + opacity)
  const x = useTransform(cardProgress, [0, 1], [startX, "0%"]);
  const y = useTransform(cardProgress, [0, 1], [startY, 0]);
  const rotate = useTransform(cardProgress, [0, 1], [startRotate, endRotate]);
  const scale = useTransform(
    cardProgress,
    [0, 1],
    [preset.initialScale, preset.finalScale]
  );
  const opacity = useTransform(
    cardProgress,
    [0, 1],
    [preset.initialOpacity, 1]
  );

  // Opacity-animated shadow layers (no per-frame box-shadow repaint jank)
  const stackedShadowOpacity = useTransform(cardProgress, [0, 1], [1, 0]);
  const settledShadowOpacity = useTransform(
    cardProgress,
    [0, 1],
    [isBusiness ? 0.25 : 0.15, 1]
  );

  const effectivePrice = calculateEffectiveMonthlyPrice(
    plan.monthlyPrice,
    billingPeriod
  );
  const moduleChipText = plan.features[0] ?? "";
  const listFeatures = plan.features.slice(1);
  const featureStartIndex = 0;
  const priceRevealIndex = listFeatures.length;
  const ctaRevealIndex = listFeatures.length + 1;

  const BadgeIcon = isScale
    ? TrendingUp
    : isBusiness
      ? Briefcase
      : Settings;

  return (
    <motion.article
      aria-label={plan.planName}
      initial={
        isMobileAnimated
          ? { opacity: 0, y: 24 }
          : shouldReduceMotion
            ? { opacity: 0 }
            : false
      }
      whileInView={
        isMobileAnimated
          ? { opacity: 1, y: 0 }
          : shouldReduceMotion
            ? { opacity: 1 }
            : undefined
      }
      viewport={{ once: true, amount: 0.15 }}
      transition={
        isMobileAnimated
          ? {
              duration: 0.45,
              delay: mobileIndex * mobileStaggerSec,
              ease: [0.22, 1, 0.36, 1],
            }
          : shouldReduceMotion
            ? { duration: 0.25, ease: "easeOut" }
            : undefined
      }
      style={
        isScrollAnimatedTier
          ? {
              x,
              y,
              rotate,
              scale,
              opacity,
              transformPerspective: tier === "lg" ? 1200 : undefined,
              willChange: isAnimating ? "transform" : "auto",
            }
          : tier === "lg" && shouldReduceMotion
            ? {
                rotate: preset.restingRotate,
                scale: preset.finalScale,
              }
            : tier === "md" && shouldReduceMotion
              ? {
                  scale: preset.finalScale,
                }
              : undefined
      }
      className={cn(
        "relative flex w-full flex-col rounded-[28px] bg-white/85 backdrop-blur-md",
        preset.zIndexClass,
        mobileOrderClass,
        isBusiness
          ? "border-2 border-[#FF6A2B] p-7 md:py-10 lg:p-8 lg:py-10"
          : "border border-white/70 p-7 ring-1 ring-[#0F172A]/[0.06] lg:p-8",
        !isInteractive && isScrollAnimatedTier
          ? "pointer-events-none"
          : "pointer-events-auto"
      )}
    >
      {/* Tight heavy shadow while cards are stacked */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[28px]"
        style={{
          opacity: isScrollAnimatedTier ? stackedShadowOpacity : 0,
          boxShadow:
            "0 16px 32px -6px rgba(15, 23, 42, 0.22), 0 6px 14px -4px rgba(15, 23, 42, 0.14)",
        }}
      />

      {/* Settled soft spread shadow / Business orange glow */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[28px]"
        style={{
          opacity: isScrollAnimatedTier ? settledShadowOpacity : 1,
          boxShadow: isBusiness
            ? "0 30px 80px -20px rgba(255, 90, 31, 0.35)"
            : "0 20px 50px -15px rgba(15, 23, 42, 0.08)",
        }}
      />

      {/* Floating "Most Popular" badge overlapping Business top edge */}
      {isBusiness && plan.popularBadge && (
        <div className="pointer-events-none absolute -top-4 left-1/2 z-20 -translate-x-1/2">
          <div className="relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FF5A1F] px-4 py-1.5 text-xs font-bold text-white shadow-[0_8px_20px_-4px_rgba(255,90,31,0.5)]">
            <Crown className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
            <span>{plan.popularBadge}</span>

            {/* Two tiny orange spark dashes at top-right */}
            <svg
              aria-hidden="true"
              viewBox="0 0 24 20"
              fill="none"
              className="absolute -right-5 -top-3 size-5 text-[#FF5A1F]"
            >
              <path
                d="M4 13L10 4"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M12 16L20 11"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>
      )}

      {/* a. Plan pill badge */}
      <div>
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
            meta.badgeVariant === "green"
              ? "bg-[#E8F8EE] text-[#16A34A]"
              : "bg-[#FFF1EA] text-[#FF5A1F]"
          )}
        >
          <BadgeIcon className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
          <span>{meta.badgeLabel}</span>
        </span>
      </div>

      {/* b. Plan title */}
      <h3 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-[#0F172A]">
        {plan.planName}
      </h3>

      {/* c. One- or two-line description */}
      <p className="mt-2 min-h-[2.75rem] text-[15px] font-medium leading-snug text-[#64748B]">
        {meta.description}
      </p>

      {/* d. Module chip */}
      <div className="mt-4">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold",
            meta.chipVariant === "green"
              ? "bg-[#E8F8EE] text-[#16A34A]"
              : "bg-[#FFF1EA] text-[#FF5A1F]"
          )}
        >
          <Check
            className="size-3.5 shrink-0 text-[#16A34A]"
            strokeWidth={2.75}
            aria-hidden="true"
          />
          <span>{moduleChipText}</span>
        </span>
      </div>

      {/* e. Static feature list */}
      <ul className="mt-6 flex-1 space-y-3">
        {listFeatures.map((feature, idx) => {
          const isDividerNote = feature.startsWith("Everything in");
          return (
            <li key={feature}>
              <InnerRevealItem
                index={featureStartIndex + idx}
                smoothProgress={smoothProgress}
                innerReveal={innerReveal}
                enabled={isScrollAnimatedTier}
                className={cn(
                  isDividerNote
                    ? "pt-1 text-xs font-semibold uppercase tracking-wide text-[#64748B]"
                    : "flex items-start gap-2.5 text-[14.5px] font-medium leading-snug text-[#0F172A]/80"
                )}
              >
                {!isDividerNote && (
                  <Check
                    className="mt-0.5 size-4 shrink-0 text-[#16A34A]"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                )}
                <span>{feature}</span>
              </InnerRevealItem>
            </li>
          );
        })}
      </ul>

      {/* f. Price */}
      <InnerRevealItem
        index={priceRevealIndex}
        smoothProgress={smoothProgress}
        innerReveal={innerReveal}
        enabled={isScrollAnimatedTier}
        className="mt-7 border-t border-[#F1E4DC] pt-6"
      >
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-4xl font-extrabold tabular-nums tracking-tight text-[#0F172A] lg:text-[2.75rem]">
            ₹{effectivePrice.toLocaleString("en-IN")}
          </span>
          <span className="text-sm font-medium text-[#64748B]">/month</span>
        </div>
        {meta.priceFootnote && (
          <p className="mt-1.5 text-xs font-medium text-[#64748B]">
            {meta.priceFootnote}
          </p>
        )}
      </InnerRevealItem>

      {/* g. CTA button */}
      <InnerRevealItem
        index={ctaRevealIndex}
        smoothProgress={smoothProgress}
        innerReveal={innerReveal}
        enabled={isScrollAnimatedTier}
        className="mt-6"
      >
        <Link
          href={plan.ctaHref}
          className={cn(
            "group/cta flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-center text-sm transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 xl:px-5",
            meta.ctaVariant === "filled"
              ? "bg-[#FF5A1F] font-bold text-white shadow-[0_12px_28px_-8px_rgba(255,90,31,0.55)] hover:bg-[#EA4D14]"
              : "border-[1.5px] border-[#FF5A1F] bg-white font-semibold text-[#FF5A1F] hover:bg-[#FFF1EA]"
          )}
        >
          <span>{plan.ctaText}</span>
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover/cta:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </InnerRevealItem>
    </motion.article>
  );
}
