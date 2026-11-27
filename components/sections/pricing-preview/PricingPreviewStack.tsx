"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import type { PricingPersona } from "@/data/pricing";
import {
  PricingPreviewCard,
  type PreviewCardPreset,
  type PreviewViewportTier,
} from "./PricingPreviewCard";

/* -------------------------------------------------------------------------- */
/*  Tunable Animation & Composition Config                                    */
/* -------------------------------------------------------------------------- */

export const PRICING_PREVIEW_STACK_CONFIG = {
  scrollOffset: ["start 90%", "start 45%"] as ["start 90%", "start 45%"],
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
  overlapPercent: 0.27, // ~25-30% of side card width tucked under Business
  mdScaleFactor: 0.7, // overlap, tilt & offsets reduced to ~70% on md
  pointerInteractiveThreshold: 0.2,
  windows: {
    business: [0, 0.65] as const,
    solo: [0.15, 0.85] as const,
    complete: [0.25, 1.0] as const,
  },
  featuresFadeWindow: [0.6, 1.0] as const,
  sparkPopThreshold: 0.9,
  idleFloat: {
    yPx: 4,
    durationSec: 6,
  },
  mobileStaggerSec: 0.12,
  cards: {
    solo: {
      initialY: -16,
      initialRotate: -2,
      initialScale: 0.92,
      initialOpacity: 0.85,
      finalY: 20,
      restingRotate: -4,
      finalScale: 0.96,
      zIndexClass: "z-10",
    },
    business: {
      initialY: 0,
      initialRotate: 0,
      initialScale: 1,
      initialOpacity: 1,
      finalY: 0,
      restingRotate: 0,
      finalScale: 1.04,
      zIndexClass: "z-30",
    },
    complete: {
      initialY: -16,
      initialRotate: 2,
      initialScale: 0.92,
      initialOpacity: 0.85,
      finalY: 20,
      restingRotate: 4,
      finalScale: 0.96,
      zIndexClass: "z-10",
    },
  } satisfies Record<"solo" | "business" | "complete", PreviewCardPreset>,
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

function cubicBezierEaseOut(x: number): number {
  const clamped = clamp01(x);
  if (clamped === 0 || clamped === 1) return clamped;

  const [x1, y1, x2, y2] = PRICING_PREVIEW_STACK_CONFIG.easingBezier;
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

interface PricingPreviewStackProps {
  plans: PricingPersona[];
}

export function PricingPreviewStack({ plans }: PricingPreviewStackProps) {
  const stackRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());

  const [tier, setTier] = useState<PreviewViewportTier>(null);
  const [sideOffsetPx, setSideOffsetPx] = useState(0);
  const [isInteractive, setIsInteractive] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isSettled, setIsSettled] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useIsomorphicLayoutEffect(() => {
    const measureLayout = () => {
      const w = window.innerWidth;
      const nextTier: PreviewViewportTier =
        w >= PRICING_PREVIEW_STACK_CONFIG.breakpoints.lg
          ? "lg"
          : w >= PRICING_PREVIEW_STACK_CONFIG.breakpoints.md
            ? "md"
            : "mobile";
      setTier(nextTier);

      const container = stackRef.current;
      if (!container || nextTier === "mobile") {
        setSideOffsetPx(0);
        return;
      }

      const stageW = container.offsetWidth;
      // Card children sit inside wrapper divs at indices 0 (solo), 1 (business), 2 (complete)
      const soloCardEl = container.children[0]?.firstElementChild as
        | HTMLElement
        | undefined;
      const bizCardEl = container.children[1]?.firstElementChild as
        | HTMLElement
        | undefined;

      const sideW = soloCardEl?.offsetWidth ?? 280;
      const bizW = bizCardEl?.offsetWidth ?? 320;
      const factor =
        nextTier === "md" ? PRICING_PREVIEW_STACK_CONFIG.mdScaleFactor : 1;

      const bizVisualHalf =
        (bizW * PRICING_PREVIEW_STACK_CONFIG.cards.business.finalScale) / 2;
      const desiredOffset =
        bizVisualHalf +
        sideW * (0.5 - PRICING_PREVIEW_STACK_CONFIG.overlapPercent);

      const maxFits = Math.max(0, (stageW - sideW) / 2);
      const computed = Math.min(desiredOffset * factor, maxFits);
      setSideOffsetPx(Math.round(computed));
    };

    measureLayout();
    window.addEventListener("resize", measureLayout);

    const el = stackRef.current;
    let observer: ResizeObserver | undefined;
    if (el && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => measureLayout());
      observer.observe(el);
    }

    return () => {
      window.removeEventListener("resize", measureLayout);
      observer?.disconnect();
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: PRICING_PREVIEW_STACK_CONFIG.scrollOffset,
  });

  const smoothProgress = useSpring(
    scrollYProgress,
    PRICING_PREVIEW_STACK_CONFIG.spring
  );

  const businessProgress = useTransform(smoothProgress, (p) =>
    mapWindowProgress(p, PRICING_PREVIEW_STACK_CONFIG.windows.business)
  );
  const soloProgress = useTransform(smoothProgress, (p) =>
    mapWindowProgress(p, PRICING_PREVIEW_STACK_CONFIG.windows.solo)
  );
  const scaleProgress = useTransform(smoothProgress, (p) =>
    mapWindowProgress(p, PRICING_PREVIEW_STACK_CONFIG.windows.complete)
  );

  const isScrollTier = (tier === "md" || tier === "lg") && !shouldReduceMotion;

  useEffect(() => {
    if (!isScrollTier) {
      setIsInteractive(true);
      setIsAnimating(false);
      setIsSettled(true);
      return;
    }

    const current = smoothProgress.get();
    setIsInteractive(
      current >= PRICING_PREVIEW_STACK_CONFIG.pointerInteractiveThreshold
    );
    setIsAnimating(current > 0.005 && current < 0.995);
    setIsSettled(current >= 0.98);
  }, [isScrollTier, smoothProgress]);

  useMotionValueEvent(smoothProgress, "change", (v) => {
    if (!isScrollTier) return;
    const nextInteractive =
      v >= PRICING_PREVIEW_STACK_CONFIG.pointerInteractiveThreshold;
    const nextAnimating = v > 0.005 && v < 0.995;
    const nextSettled = v >= 0.98;

    setIsInteractive((prev) =>
      prev === nextInteractive ? prev : nextInteractive
    );
    setIsAnimating((prev) => (prev === nextAnimating ? prev : nextAnimating));
    setIsSettled((prev) => (prev === nextSettled ? prev : nextSettled));
  });

  return (
    <div
      ref={stackRef}
      className="relative flex flex-col gap-6 md:block md:min-h-[430px] lg:min-h-[450px]"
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

        const targetX =
          key === "solo"
            ? -sideOffsetPx
            : key === "complete"
              ? sideOffsetPx
              : 0;

        const mobileOrderClass =
          key === "business"
            ? "order-1 md:order-none"
            : key === "solo"
              ? "order-2 md:order-none"
              : "order-3 md:order-none";

        const mobileIndex = key === "business" ? 0 : key === "solo" ? 1 : 2;

        return (
          <PricingPreviewCard
            key={plan.id}
            plan={plan}
            tier={tier}
            smoothProgress={smoothProgress}
            cardProgress={cardProgress}
            preset={PRICING_PREVIEW_STACK_CONFIG.cards[key]}
            targetX={targetX}
            mdScaleFactor={PRICING_PREVIEW_STACK_CONFIG.mdScaleFactor}
            featuresFadeWindow={PRICING_PREVIEW_STACK_CONFIG.featuresFadeWindow}
            sparkPopThreshold={PRICING_PREVIEW_STACK_CONFIG.sparkPopThreshold}
            idleFloat={PRICING_PREVIEW_STACK_CONFIG.idleFloat}
            isInteractive={isInteractive}
            isAnimating={isAnimating}
            isSettled={isSettled}
            isHovered={hoveredId === plan.id}
            onHoverStart={() => setHoveredId(plan.id)}
            onHoverEnd={() =>
              setHoveredId((prev) => (prev === plan.id ? null : prev))
            }
            mobileOrderClass={mobileOrderClass}
            mobileIndex={mobileIndex}
            mobileStaggerSec={PRICING_PREVIEW_STACK_CONFIG.mobileStaggerSec}
            shouldReduceMotion={shouldReduceMotion}
          />
        );
      })}
    </div>
  );
}
