"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import type { BillingPeriod, PricingPersona } from "@/data/pricing";
import { FloatingModules } from "./FloatingModules";
import {
  PricingCard,
  type PricingCardStackPreset,
  type ViewportTier,
} from "./PricingCard";

/* -------------------------------------------------------------------------- */
/*  Tunable Animation Config                                                  */
/* -------------------------------------------------------------------------- */

export const PRICING_STACK_CONFIG = {
  scrollOffset: ["start 85%", "start 35%"] as ["start 85%", "start 35%"],
  spring: {
    stiffness: 90,
    damping: 24,
    mass: 0.6,
  },
  easingBezier: [0.22, 1, 0.36, 1] as const,
  breakpoints: {
    md: 768,
    lg: 1024,
  },
  mdScaleFactor: 0.6,
  pointerInteractiveThreshold: 0.3,
  windows: {
    business: [0, 0.7] as const,
    solo: [0.15, 0.85] as const,
    complete: [0.25, 1.0] as const,
  },
  innerReveal: {
    start: 0.6,
    end: 1.0,
    itemStaggerSpan: 0.025,
    itemDurationSpan: 0.2,
    yOffsetPx: 10,
  },
  decorFadeWindow: [0.5, 1.0] as const,
  decorDriftYPx: 18,
  mobileStaggerSec: 0.12,
  cards: {
    solo: {
      initialXPercent: 88, // 100% - 12% toward center
      initialY: 24,
      initialRotate: -6,
      initialScale: 0.94,
      initialOpacity: 0.9,
      restingRotate: -2,
      finalScale: 1,
      zIndexClass: "z-20",
    },
    business: {
      initialXPercent: 0,
      initialY: 0,
      initialRotate: 0,
      initialScale: 1,
      initialOpacity: 1,
      restingRotate: 0,
      finalScale: 1.04,
      zIndexClass: "z-30",
    },
    complete: {
      initialXPercent: -88, // 100% - 12% toward center
      initialY: 40,
      initialRotate: 6,
      initialScale: 0.92,
      initialOpacity: 0.85,
      restingRotate: 2,
      finalScale: 1,
      zIndexClass: "z-10",
    },
  } satisfies Record<"solo" | "business" | "complete", PricingCardStackPreset>,
} as const;

/* -------------------------------------------------------------------------- */
/*  Helpers                                                                   */
/* -------------------------------------------------------------------------- */

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function sampleCubicBezier(t: number, p1: number, p2: number): number {
  const u = 1 - t;
  return 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t;
}

function sampleCubicBezierDerivative(t: number, p1: number, p2: number): number {
  const u = 1 - t;
  return 3 * u * u * p1 + 6 * u * t * (p2 - p1) + 3 * t * t * (1 - p2);
}

/**
 * Evaluates cubic-bezier(0.22, 1, 0.36, 1) for a clamped [0, 1] progress.
 */
function cubicBezierEaseOut(x: number): number {
  const clamped = clamp01(x);
  if (clamped === 0 || clamped === 1) return clamped;

  const [x1, y1, x2, y2] = PRICING_STACK_CONFIG.easingBezier;
  let t = clamped;

  for (let i = 0; i < 6; i++) {
    const err = sampleCubicBezier(t, x1, x2) - clamped;
    if (Math.abs(err) < 1e-5) break;
    const dx = sampleCubicBezierDerivative(t, x1, x2);
    if (Math.abs(dx) < 1e-5) break;
    t = clamp01(t - err / dx);
  }

  return sampleCubicBezier(t, y1, y2);
}

function mapWindowProgress(
  p: number,
  window: readonly [number, number]
): number {
  const [start, end] = window;
  if (end <= start) return p >= end ? 1 : 0;
  return cubicBezierEaseOut((p - start) / (end - start));
}

/* -------------------------------------------------------------------------- */
/*  Component                                                                 */
/* -------------------------------------------------------------------------- */

interface PricingCardStackProps {
  plans: PricingPersona[];
  billingPeriod: BillingPeriod;
  trustStrip?: ReactNode;
  billingToggle?: ReactNode;
}

export function PricingCardStack({
  plans,
  billingPeriod,
  trustStrip,
  billingToggle,
}: PricingCardStackProps) {
  const stackRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());

  const [tier, setTier] = useState<ViewportTier>(null);
  const [isInteractive, setIsInteractive] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);

  // Measure viewport breakpoint & observe stack width safely post-mount
  useIsomorphicLayoutEffect(() => {
    const updateTier = () => {
      const w = window.innerWidth;
      if (w >= PRICING_STACK_CONFIG.breakpoints.lg) {
        setTier("lg");
      } else if (w >= PRICING_STACK_CONFIG.breakpoints.md) {
        setTier("md");
      } else {
        setTier("mobile");
      }
    };

    updateTier();
    window.addEventListener("resize", updateTier);

    const el = stackRef.current;
    let observer: ResizeObserver | undefined;
    if (el && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        updateTier();
      });
      observer.observe(el);
    }

    return () => {
      window.removeEventListener("resize", updateTier);
      observer?.disconnect();
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: PRICING_STACK_CONFIG.scrollOffset,
  });

  const smoothProgress = useSpring(scrollYProgress, PRICING_STACK_CONFIG.spring);

  // Per-card eased progress windows
  const businessProgress = useTransform(smoothProgress, (p) =>
    mapWindowProgress(p, PRICING_STACK_CONFIG.windows.business)
  );
  const soloProgress = useTransform(smoothProgress, (p) =>
    mapWindowProgress(p, PRICING_STACK_CONFIG.windows.solo)
  );
  const scaleProgress = useTransform(smoothProgress, (p) =>
    mapWindowProgress(p, PRICING_STACK_CONFIG.windows.complete)
  );

  // Trust strip & billing pill fade + drift over progress 0.5 -> 1
  const chromeOpacity = useTransform(
    smoothProgress,
    [
      PRICING_STACK_CONFIG.decorFadeWindow[0],
      PRICING_STACK_CONFIG.decorFadeWindow[1],
    ],
    [0, 1],
    { clamp: true }
  );
  const chromeY = useTransform(
    smoothProgress,
    [
      PRICING_STACK_CONFIG.decorFadeWindow[0],
      PRICING_STACK_CONFIG.decorFadeWindow[1],
    ],
    [PRICING_STACK_CONFIG.decorDriftYPx, 0],
    { clamp: true }
  );

  const isScrollTier = (tier === "md" || tier === "lg") && !shouldReduceMotion;

  // Sync pointer-events & will-change booleans only when crossing thresholds
  useEffect(() => {
    if (!isScrollTier) {
      setIsInteractive(true);
      setIsAnimating(false);
      return;
    }

    const current = smoothProgress.get();
    setIsInteractive(current >= PRICING_STACK_CONFIG.pointerInteractiveThreshold);
    setIsAnimating(current > 0.005 && current < 0.995);
  }, [isScrollTier, smoothProgress]);

  useMotionValueEvent(smoothProgress, "change", (v) => {
    if (!isScrollTier) return;
    const nextInteractive =
      v >= PRICING_STACK_CONFIG.pointerInteractiveThreshold;
    const nextAnimating = v > 0.005 && v < 0.995;

    setIsInteractive((prev) =>
      prev === nextInteractive ? prev : nextInteractive
    );
    setIsAnimating((prev) => (prev === nextAnimating ? prev : nextAnimating));
  });

  return (
    <>
      {trustStrip && (
        <motion.div
          style={
            isScrollTier
              ? { opacity: chromeOpacity, y: chromeY }
              : undefined
          }
        >
          {trustStrip}
        </motion.div>
      )}

      {/* Stage wrapper reserves dedicated side gutters on lg+ for floating decor */}
      <div className="relative mx-auto mt-14 max-w-[1440px] sm:mt-16 lg:px-[184px] xl:px-[196px] 2xl:px-[204px]">
        <FloatingModules
          progress={smoothProgress}
          fadeWindow={PRICING_STACK_CONFIG.decorFadeWindow}
          driftYPx={PRICING_STACK_CONFIG.decorDriftYPx}
          shouldReduceMotion={shouldReduceMotion}
        />

        {/* Cards grid (ref'd wrapper for scroll progress; reserves full height from SSR) */}
        <div
          ref={stackRef}
          className="relative z-10 mx-auto flex max-w-[1060px] flex-col items-stretch gap-8 md:grid md:grid-cols-3 md:items-center md:gap-4 lg:gap-5 xl:gap-7"
        >
          {plans.map((plan) => {
            const key =
              plan.id === "business"
                ? "business"
                : plan.id === "complete"
                  ? "complete"
                  : "solo";

            const cardProgress =
              key === "business"
                ? businessProgress
                : key === "complete"
                  ? scaleProgress
                  : soloProgress;

            const mobileOrderClass =
              key === "business"
                ? "order-1 md:order-none"
                : key === "solo"
                  ? "order-2 md:order-none"
                  : "order-3 md:order-none";

            const mobileIndex =
              key === "business" ? 0 : key === "solo" ? 1 : 2;

            return (
              <PricingCard
                key={plan.id}
                plan={plan}
                billingPeriod={billingPeriod}
                tier={tier}
                smoothProgress={smoothProgress}
                cardProgress={cardProgress}
                preset={PRICING_STACK_CONFIG.cards[key]}
                mdScaleFactor={PRICING_STACK_CONFIG.mdScaleFactor}
                innerReveal={PRICING_STACK_CONFIG.innerReveal}
                isInteractive={isInteractive}
                isAnimating={isAnimating}
                mobileOrderClass={mobileOrderClass}
                mobileIndex={mobileIndex}
                mobileStaggerSec={PRICING_STACK_CONFIG.mobileStaggerSec}
                shouldReduceMotion={shouldReduceMotion}
              />
            );
          })}
        </div>
      </div>

      {billingToggle && (
        <motion.div
          className="relative z-20"
          style={
            isScrollTier
              ? { opacity: chromeOpacity, y: chromeY }
              : undefined
          }
        >
          {billingToggle}
        </motion.div>
      )}
    </>
  );
}
