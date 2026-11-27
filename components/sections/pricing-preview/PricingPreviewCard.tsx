"use client";

import Link from "next/link";
import {
  motion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Briefcase, Check, Crown, Ticket, TrendingUp } from "lucide-react";
import type { PricingPersona } from "@/data/pricing";
import { cn } from "@/lib/utils";
import {
  PREVIEW_CARD_META,
  PRICING_PREVIEW_ROUTE,
  derivePreviewFeatures,
} from "./pricingPreviewConfig";

export type PreviewViewportTier = "mobile" | "md" | "lg" | null;

export interface PreviewCardPreset {
  initialY: number;
  initialRotate: number;
  initialScale: number;
  initialOpacity: number;
  finalY: number;
  restingRotate: number;
  finalScale: number;
  zIndexClass: string;
}

interface PricingPreviewCardProps {
  plan: PricingPersona;
  tier: PreviewViewportTier;
  smoothProgress: MotionValue<number>;
  cardProgress: MotionValue<number>;
  preset: PreviewCardPreset;
  targetX: number;
  mdScaleFactor: number;
  featuresFadeWindow: readonly [number, number];
  sparkPopThreshold: number;
  idleFloat: { yPx: number; durationSec: number };
  isInteractive: boolean;
  isAnimating: boolean;
  isSettled: boolean;
  isHovered: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  mobileOrderClass: string;
  mobileIndex: number;
  mobileStaggerSec: number;
  shouldReduceMotion: boolean;
}

const BADGE_ICONS = {
  ticket: Ticket,
  briefcase: Briefcase,
  trendingUp: TrendingUp,
} as const;

export function PricingPreviewCard({
  plan,
  tier,
  smoothProgress,
  cardProgress,
  preset,
  targetX,
  mdScaleFactor,
  featuresFadeWindow,
  sparkPopThreshold,
  idleFloat,
  isInteractive,
  isAnimating,
  isSettled,
  isHovered,
  onHoverStart,
  onHoverEnd,
  mobileOrderClass,
  mobileIndex,
  mobileStaggerSec,
  shouldReduceMotion,
}: PricingPreviewCardProps) {
  const key =
    plan.id === "business" || plan.id === "complete" ? plan.id : "solo";
  const meta = PREVIEW_CARD_META[key];
  const isBusiness = key === "business";
  const isScale = key === "complete";
  const BadgeIcon = BADGE_ICONS[meta.iconKey];
  const features = derivePreviewFeatures(plan);

  const isScrollTier =
    (tier === "md" || tier === "lg") && !shouldReduceMotion;
  const isMobileAnimated = tier === "mobile" && !shouldReduceMotion;
  const offsetFactor = tier === "md" ? mdScaleFactor : 1;

  // Scroll-linked transforms from collapsed deck (0) -> overlapped fan (1)
  const x = useTransform(cardProgress, [0, 1], [0, targetX]);
  const y = useTransform(
    cardProgress,
    [0, 1],
    [preset.initialY, preset.finalY * offsetFactor]
  );
  const rotate = useTransform(
    cardProgress,
    [0, 1],
    [preset.initialRotate, preset.restingRotate * offsetFactor]
  );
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

  // Opacity-driven shadows (no frame-by-frame box-shadow repaints)
  const stackedShadowOpacity = useTransform(cardProgress, [0, 1], [1, 0]);
  const settledShadowOpacity = useTransform(
    cardProgress,
    [0, 1],
    [isBusiness ? 0.25 : 0.15, 1]
  );

  // Card features fade in over progress 0.6 -> 1
  const featuresOpacity = useTransform(
    smoothProgress,
    [featuresFadeWindow[0], featuresFadeWindow[1]],
    [0, 1],
    { clamp: true }
  );

  // Spark dashes near "Most Popular" pop in at ~0.9
  const sparkOpacity = useTransform(
    smoothProgress,
    [Math.max(0, sparkPopThreshold - 0.06), sparkPopThreshold],
    [0, 1],
    { clamp: true }
  );
  const sparkScale = useTransform(
    smoothProgress,
    [Math.max(0, sparkPopThreshold - 0.06), sparkPopThreshold],
    [0.5, 1],
    { clamp: true }
  );

  return (
    <div
      className={cn(
        mobileOrderClass,
        "md:pointer-events-none md:absolute md:inset-0 md:flex md:items-center md:justify-center",
        isHovered ? (isBusiness ? "md:z-40" : "md:z-20") : preset.zIndexClass
      )}
    >
      <motion.div
        onHoverStart={onHoverStart}
        onHoverEnd={onHoverEnd}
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
        viewport={{ once: true, amount: 0.2 }}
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
          isScrollTier
            ? {
                x,
                y,
                rotate,
                scale,
                opacity,
                willChange: isAnimating ? "transform" : "auto",
              }
            : tier !== "mobile" && tier !== null && shouldReduceMotion
              ? {
                  x: targetX,
                  y: preset.finalY * offsetFactor,
                  rotate: preset.restingRotate * offsetFactor,
                  scale: preset.finalScale,
                }
              : undefined
        }
        className={cn(
          "relative w-full",
          isBusiness
            ? "md:w-[272px] lg:w-[292px] xl:w-[330px]"
            : "md:w-[244px] lg:w-[264px] xl:w-[296px]",
          !isInteractive && isScrollTier
            ? "pointer-events-none"
            : "pointer-events-auto"
        )}
      >
        {/* Optional idle float for settled Business card + desktop hover lift */}
        <motion.div
          animate={
            !shouldReduceMotion &&
            isBusiness &&
            isSettled &&
            (tier === "md" || tier === "lg") &&
            !isHovered
              ? { y: [-idleFloat.yPx, idleFloat.yPx, -idleFloat.yPx] }
              : { y: 0 }
          }
          transition={
            !shouldReduceMotion &&
            isBusiness &&
            isSettled &&
            (tier === "md" || tier === "lg") &&
            !isHovered
              ? {
                  duration: idleFloat.durationSec,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.2 }
          }
          className={cn(
            "relative transition-transform duration-200 ease-out",
            "[@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-2"
          )}
        >
          <Link
            href={PRICING_PREVIEW_ROUTE}
            aria-label={`${plan.planName} — ₹${plan.monthlyPrice.toLocaleString("en-IN")} per month. View full pricing plans.`}
            className={cn(
              "group relative block overflow-visible rounded-[28px] bg-gradient-to-b from-white/95 to-[#FFF9F4]/92 p-7 backdrop-blur-md transition-[border-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2",
              isBusiness
                ? "border-2 border-[#FF6A2B] md:py-10"
                : "border border-white/80 ring-1 ring-[#0F172A]/[0.05] md:py-7"
            )}
          >
            {/* Soft orange gradient wash at the bottom of the Business card */}
            {isBusiness && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 rounded-b-[26px] bg-gradient-to-t from-[#FF5A1F]/[0.1] via-[#FF5A1F]/[0.03] to-transparent"
              />
            )}

            {/* Tight heavy shadow while deck is collapsed */}
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 rounded-[28px]"
              style={{
                opacity: isScrollTier ? stackedShadowOpacity : 0,
                boxShadow:
                  "0 16px 32px -8px rgba(15, 23, 42, 0.24), 0 6px 14px -4px rgba(15, 23, 42, 0.14)",
              }}
            />

            {/* Diffuse warm shadow / Business orange glow */}
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 rounded-[28px]"
              style={{
                opacity: isScrollTier ? settledShadowOpacity : 1,
                boxShadow: isBusiness
                  ? "0 30px 80px -20px rgba(255, 90, 31, 0.4)"
                  : "0 24px 60px -24px rgba(120, 60, 20, 0.25)",
              }}
            />

            {/* Floating "Most Popular" pill on Business */}
            {isBusiness && plan.popularBadge && (
              <div className="pointer-events-none absolute -top-4 left-1/2 z-20 -translate-x-1/2">
                <div className="relative inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FF5A1F] px-4 py-1.5 text-xs font-semibold text-white shadow-[0_8px_20px_-4px_rgba(255,90,31,0.5)]">
                  <Crown
                    className="size-3.5"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                  <span>{plan.popularBadge}</span>

                  {/* Three tiny orange spark dashes */}
                  <motion.svg
                    aria-hidden="true"
                    viewBox="0 0 26 24"
                    fill="none"
                    style={
                      isScrollTier
                        ? { opacity: sparkOpacity, scale: sparkScale }
                        : undefined
                    }
                    className="absolute -right-6 -top-3.5 size-6 text-[#FF5A1F]"
                  >
                    <path
                      d="M4 11L7 3"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M10 14L17 7"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    <path
                      d="M14 19L23 16"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </motion.svg>
                </div>
              </div>
            )}

            {/* a. Plan badge pill */}
            <div className={cn(isScale && "md:flex md:justify-end")}>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold",
                  meta.badgeVariant === "green"
                    ? "bg-[#E8F8EE] text-[#16A34A]"
                    : "bg-[#FFF1EA] text-[#FF5A1F]"
                )}
              >
                <BadgeIcon
                  className="size-3.5"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
                <span>{meta.badgeLabel}</span>
              </span>
            </div>

            {/* b. Plan title */}
            <h3
              className={cn(
                "mt-4 font-display text-2xl font-extrabold tracking-tight text-[#0F172A] xl:text-[1.7rem]",
                isScale && "md:text-right"
              )}
            >
              {plan.planName}
            </h3>

            {/* c. Price */}
            <div
              className={cn(
                "mt-3 flex items-baseline gap-1.5",
                isScale && "md:justify-end"
              )}
            >
              <span className="font-display text-4xl font-extrabold tabular-nums tracking-tight text-[#0F172A] xl:text-[2.75rem]">
                ₹{plan.monthlyPrice.toLocaleString("en-IN")}
              </span>
              <span className="text-base font-medium text-[#64748B]">
                /month
              </span>
            </div>

            {/* d. 1px light divider */}
            <div
              aria-hidden="true"
              className="my-5 h-px w-full bg-[#F1E4DC]"
            />

            {/* e. Three compact feature rows */}
            <motion.ul
              style={isScrollTier ? { opacity: featuresOpacity } : undefined}
              className={cn("relative z-10 space-y-3", isScale && "md:text-right")}
            >
              {features.map((feature) => (
                <li
                  key={feature}
                  className={cn(
                    "flex items-center gap-2.5 text-[15px] font-medium text-[#0F172A] xl:text-base",
                    isScale && "md:flex-row-reverse"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="grid size-5 shrink-0 place-items-center rounded-full bg-[#E8F8EE] text-[#16A34A]"
                  >
                    <Check className="size-3" strokeWidth={2.75} />
                  </span>
                  <span className="truncate">{feature}</span>
                </li>
              ))}
            </motion.ul>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
