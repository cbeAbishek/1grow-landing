"use client";

import { forwardRef, useCallback, useEffect, useId, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  GraduationCap,
  TrendingUp,
  User,
} from "lucide-react";
import type { PricingPersona } from "@/data/pricing";
import { cn } from "@/lib/utils";
import { PersonaGif } from "./PersonaGif";
import { SparkBurst } from "./SparkBurst";
import {
  PRICING_WALLET_CONFIG,
  WALLET_PLAN_META,
  type WalletPlanId,
} from "./pricingWalletConfig";

interface WalletCardProps {
  plan: PricingPersona;
  index: number;
  /** True while this wallet's inner card is jumped out / open */
  isActive: boolean;
  /** True strictly while this plan's popup/sheet is open and visible */
  isPopupOpen: boolean;
  popoverId: string;
  isInView: boolean;
  isDesktopOrTablet: boolean;
  shouldReduceMotion: boolean;
  onSelect: (planId: string) => void;
  mobileOrderClass: string;
}

type WalletAnimPhase = "idle" | "anticipation" | "jumping" | "out" | "impact";

const WALLET_SVG_PALETTE: Record<
  WalletPlanId,
  {
    rimTop: string;
    rimBottom: string;
    rimStroke: string;
    bodyTop: string;
    bodyBottom: string;
    bodyStroke: string;
    bodyStrokeWidth: number;
    lipHighlight: string;
    dropShadow: string;
    hoverDropShadow: string;
  }
> = {
  solo: {
    rimTop: "#C5B4FD",
    rimBottom: "#E6DCFF",
    rimStroke: "rgba(255, 255, 255, 0.85)",
    bodyTop: "#F3EEFF",
    bodyBottom: "#DCD0FF",
    bodyStroke: "rgba(255, 255, 255, 0.85)",
    bodyStrokeWidth: 1.5,
    lipHighlight: "rgba(255, 255, 255, 0.95)",
    dropShadow: "drop-shadow(0 20px 30px rgba(15, 23, 42, 0.14))",
    hoverDropShadow: "drop-shadow(0 26px 36px rgba(15, 23, 42, 0.2))",
  },
  business: {
    rimTop: "#F9AE80",
    rimBottom: "#FFD9C0",
    rimStroke: "rgba(255, 138, 91, 0.7)",
    bodyTop: "#FFF3EA",
    bodyBottom: "#FFD9C0",
    bodyStroke: "#FF6A2B",
    bodyStrokeWidth: 2,
    lipHighlight: "rgba(255, 255, 255, 0.95)",
    dropShadow: "drop-shadow(0 26px 42px rgba(255, 90, 31, 0.34))",
    hoverDropShadow: "drop-shadow(0 30px 48px rgba(255, 90, 31, 0.42))",
  },
  complete: {
    rimTop: "#9BE0B5",
    rimBottom: "#CFF3DC",
    rimStroke: "rgba(255, 255, 255, 0.85)",
    bodyTop: "#EAFBF0",
    bodyBottom: "#C9F0D6",
    bodyStroke: "rgba(255, 255, 255, 0.85)",
    bodyStrokeWidth: 1.5,
    lipHighlight: "rgba(255, 255, 255, 0.95)",
    dropShadow: "drop-shadow(0 20px 30px rgba(15, 23, 42, 0.14))",
    hoverDropShadow: "drop-shadow(0 26px 36px rgba(15, 23, 42, 0.2))",
  },
};

function BusinessRisingChartSvg() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 92 78"
      fill="none"
      className="h-[62px] w-[74px] shrink-0 drop-shadow-sm lg:h-[72px] lg:w-[86px] xl:h-[78px] xl:w-[92px]"
    >
      <rect x="6" y="42" width="16" height="30" rx="5" fill="#FFD3B8" />
      <rect x="28" y="29" width="16" height="43" rx="5" fill="#FF9E6D" />
      <rect x="50" y="15" width="16" height="57" rx="5" fill="#FF5A1F" />
      <path
        d="M11 33L34 18L51 22L74 6"
        stroke="#FF5A1F"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M64 6H74V16"
        stroke="#FF5A1F"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export const WalletCard = forwardRef<HTMLButtonElement, WalletCardProps>(
  function WalletCard(
    {
      plan,
      index,
      isActive,
      isPopupOpen,
      popoverId,
      isInView,
      isDesktopOrTablet,
      shouldReduceMotion,
      onSelect,
      mobileOrderClass,
    },
    ref
  ) {
    const key: WalletPlanId =
      plan.id === "business" || plan.id === "complete" ? plan.id : "solo";
    const meta = WALLET_PLAN_META[key];
    const svgPalette = WALLET_SVG_PALETTE[key];
    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
    const isBusiness = key === "business";
    const isSolo = key === "solo";

    const [isHovered, setIsHovered] = useState(false);
    const [phase, setPhase] = useState<WalletAnimPhase>("idle");
    const [isBursting, setIsBursting] = useState(false);
    const [burstKey, setBurstKey] = useState(0);
    const [personaHop, setPersonaHop] = useState(false);

    // GIF playback state: static at rest ("hold"), plays exactly once on click, then returns to static
    const [gifMode, setGifMode] = useState<"hold" | "once">("hold");
    const [gifRestartToken, setGifRestartToken] = useState(0);

    const prevActiveRef = useRef(isActive);
    const timersRef = useRef<number[]>([]);

    const clearTimers = useCallback(() => {
      for (const id of timersRef.current) window.clearTimeout(id);
      timersRef.current = [];
    }, []);

    useEffect(() => clearTimers, [clearTimers]);

    useEffect(() => {
      const wasActive = prevActiveRef.current;
      prevActiveRef.current = isActive;

      if (wasActive === isActive) return;
      clearTimers();

      if (isActive) {
        setGifMode("once");
        setGifRestartToken((t) => t + 1);
      } else {
        setGifMode("hold");
      }

      if (shouldReduceMotion) {
        setPhase(isActive ? "out" : "idle");
        setPersonaHop(false);
        setIsBursting(false);
        return;
      }

      if (isActive) {
        // 1. Anticipation squash -> 2. Jump peak + one-shot SparkBurst -> 3. Settle out
        setPhase("anticipation");
        setPersonaHop(true);

        const t1 = window.setTimeout(() => {
          setPhase("jumping");
        }, PRICING_WALLET_CONFIG.jump.anticipationMs);

        const t2 = window.setTimeout(() => {
          setBurstKey((k) => k + 1);
          setIsBursting(true);
        }, PRICING_WALLET_CONFIG.jump.anticipationMs + 210);

        const t3 = window.setTimeout(() => {
          setPhase("out");
          setPersonaHop(false);
        }, 460);

        timersRef.current.push(t1, t2, t3);
      } else {
        // Drop back with slight impact squash
        setIsBursting(false);
        setPhase("impact");
        setPersonaHop(false);
        const t1 = window.setTimeout(() => {
          setPhase("idle");
        }, 260);
        timersRef.current.push(t1);
      }
    }, [isActive, shouldReduceMotion, clearTimers]);

    const handleBurstComplete = useCallback(() => {
      setIsBursting(false);
    }, []);

    const handleGifOnceComplete = useCallback(() => {
      setGifMode("hold");
    }, []);

    const PillIcon = isBusiness ? Building2 : key === "complete" ? TrendingUp : User;

    const walletDelay = index * PRICING_WALLET_CONFIG.entrance.walletStaggerSec;
    const isActiveMotion = phase === "jumping" || phase === "anticipation";

    const walletScaleAnimate = shouldReduceMotion
      ? { scaleX: 1, scaleY: 1 }
      : phase === "anticipation"
        ? {
            scaleX: PRICING_WALLET_CONFIG.jump.squashScaleX,
            scaleY: PRICING_WALLET_CONFIG.jump.squashScaleY,
          }
        : phase === "impact"
          ? {
              scaleX: PRICING_WALLET_CONFIG.jump.impactSquashScaleX,
              scaleY: PRICING_WALLET_CONFIG.jump.impactSquashScaleY,
            }
          : { scaleX: 1, scaleY: 1 };

    const innerCardAnimate = shouldReduceMotion
      ? {
          y: isActive ? PRICING_WALLET_CONFIG.jump.restOutY : 0,
          rotate: 0,
          scale: 1,
        }
      : phase === "jumping"
        ? {
            y: PRICING_WALLET_CONFIG.jump.peakY,
            rotate: -4,
            scale: PRICING_WALLET_CONFIG.jump.peakScale,
          }
        : phase === "out"
          ? {
              y: PRICING_WALLET_CONFIG.jump.restOutY,
              rotate: 0,
              scale: 1.02,
            }
          : isHovered
            ? {
                y: PRICING_WALLET_CONFIG.hover.innerCardLiftYPx,
                rotate: 0,
                scale: 1,
              }
            : {
                y: [
                  -PRICING_WALLET_CONFIG.idle.bobYPx,
                  PRICING_WALLET_CONFIG.idle.bobYPx,
                ],
                rotate: 0,
                scale: 1,
              };

    const innerCardTransition = shouldReduceMotion
      ? { duration: 0.15 }
      : phase === "jumping"
        ? PRICING_WALLET_CONFIG.jump.spring
        : phase === "out" || phase === "impact" || phase === "anticipation"
          ? PRICING_WALLET_CONFIG.jump.dropSpring
          : isHovered
            ? { type: "tween" as const, duration: 0.22, ease: "easeOut" as const }
            : {
                type: "tween" as const,
                duration: PRICING_WALLET_CONFIG.idle.durationSec / 2,
                delay: index * 0.6,
                repeat: Infinity,
                repeatType: "reverse" as const,
                ease: "easeInOut" as const,
              };

    return (
      <motion.div
        initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 60 }}
        animate={
          isInView
            ? { opacity: 1, y: 0 }
            : shouldReduceMotion
              ? { opacity: 0 }
              : { opacity: 0, y: 60 }
        }
        transition={{
          duration: shouldReduceMotion ? 0.25 : 0.6,
          delay: shouldReduceMotion ? 0 : walletDelay,
          ease: PRICING_WALLET_CONFIG.entrance.ease,
        }}
        className={cn(
          "relative w-full",
          mobileOrderClass,
          isBusiness ? "z-20 md:-translate-y-3 md:scale-[1.04]" : "z-10"
        )}
      >
        <button
          ref={ref}
          type="button"
          data-wallet-id={plan.id}
          aria-expanded={isPopupOpen}
          aria-controls={popoverId}
          aria-haspopup="dialog"
          onClick={() => onSelect(plan.id)}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className={cn(
            "group/wallet relative block w-full cursor-pointer rounded-[32px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-4",
            isBusiness
              ? "pt-[120px] md:pt-[128px] lg:pt-[162px] xl:pt-[192px]"
              : "pt-[86px] md:pt-[90px] lg:pt-[110px] xl:pt-[124px]",
            "[@media(hover:hover)_and_(pointer:fine)]:transition-transform [@media(hover:hover)_and_(pointer:fine)]:duration-200 [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-1.5"
          )}
        >
          {/* Single isolation wrapper: L1 rim (z-10), L2 inner card (z-20), L3 body (z-30), L4 content (z-40), outer persona (z-50) */}
          <motion.div
            animate={walletScaleAnimate}
            transition={{
              duration:
                phase === "anticipation"
                  ? PRICING_WALLET_CONFIG.jump.anticipationMs / 1000
                  : 0.24,
              ease: "easeOut",
            }}
            style={{
              transformOrigin: "bottom center",
              willChange: isActiveMotion ? "transform" : "auto",
            }}
            className="relative isolate h-[196px] w-full md:h-[225px] lg:h-[275px] xl:h-[330px]"
          >
            {/* L1: Continuous semi-elliptical pouch opening & recessed inner shadow (z-10) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 400 92"
              fill="none"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -top-[24px] left-0 right-0 z-10 h-[62px] w-full md:-top-[26px] md:h-[68px] lg:-top-[31px] lg:h-[80px] xl:-top-[36px] xl:h-[92px]"
            >
              <defs>
                <linearGradient
                  id={`rim-grad-${uid}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor={svgPalette.rimTop} />
                  <stop offset="100%" stopColor={svgPalette.rimBottom} />
                </linearGradient>
                <linearGradient
                  id={`rim-cavity-${uid}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#0F172A" stopOpacity="0.16" />
                  <stop offset="35%" stopColor="#0F172A" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#0F172A" stopOpacity="0.2" />
                </linearGradient>
              </defs>

              {/* Back wallet arch matching side walls seamlessly */}
              <path
                d="M 0 92 L 0 68 C 0 28, 85 4, 200 4 C 315 4, 400 28, 400 68 L 400 92 Z"
                fill={`url(#rim-grad-${uid})`}
              />
              {/* Subtle recessed cavity shading inside the opening */}
              <path
                d="M 4 92 L 4 68 C 4 30, 88 7, 200 7 C 312 7, 396 30, 396 68 L 396 92 Z"
                fill={`url(#rim-cavity-${uid})`}
              />
              {/* Crisp rim edge highlight along the semi-elliptical arch */}
              <path
                d="M 1 68 C 1 29, 86 4.5, 200 4.5 C 314 4.5, 399 29, 399 68"
                stroke={svgPalette.rimStroke}
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* L2: Inner card / Business persona + chart (z-20) */}
            <div
              className={cn(
                "pointer-events-none absolute inset-x-0 z-20 flex justify-center",
                isBusiness
                  ? "-top-[116px] md:-top-[126px] lg:-top-[158px] xl:-top-[188px]"
                  : "-top-[80px] md:-top-[84px] lg:-top-[102px] xl:-top-[115px]"
              )}
            >
              <motion.div
                initial={shouldReduceMotion ? { y: 0 } : { y: 70 }}
                animate={isInView ? { y: 0 } : { y: 70 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.55,
                  delay: shouldReduceMotion ? 0 : walletDelay + 0.22,
                  ease: PRICING_WALLET_CONFIG.entrance.ease,
                }}
              >
                <motion.div
                  animate={innerCardAnimate}
                  transition={innerCardTransition}
                  style={{
                    willChange: isActiveMotion ? "transform" : "auto",
                  }}
                  className="relative"
                >
                  <SparkBurst
                    active={isBursting}
                    burstKey={burstKey}
                    color={meta.accentHex}
                    shouldReduceMotion={shouldReduceMotion}
                    onComplete={handleBurstComplete}
                  />

                  {isBusiness ? (
                    /* Business L2: centered persona by visual center + rising chart overlapping left shoulder */
                    <div className="relative flex justify-center">
                      {/* Rising chart positioned to the left, partially overlapping left shoulder */}
                      <div className="pointer-events-none absolute -left-[46px] top-[56px] z-20 md:-left-[50px] md:top-[62px] lg:-left-[60px] lg:top-[76px] xl:-left-[68px] xl:top-[92px]">
                        <BusinessRisingChartSvg />
                      </div>

                      {/* Business persona enlarged so head + shoulders + upper chest sit above the wallet body */}
                      <div
                        className="relative z-10 w-[196px] md:w-[214px] lg:w-[264px] xl:w-[308px]"
                        style={{
                          aspectRatio: `${meta.persona.width} / ${meta.persona.height}`,
                        }}
                      >
                        <PersonaGif
                          src={meta.persona.src}
                          stillSrc={meta.persona.stillSrc}
                          mode={gifMode}
                          afterOnce={PRICING_WALLET_CONFIG.afterOnce}
                          fallbackDurationMs={meta.persona.gifDurationMs}
                          restartToken={gifRestartToken}
                          reducedMotion={shouldReduceMotion}
                          visualCenterOffsetX={meta.persona.visualCenterOffsetX}
                          visualTopOffset={meta.persona.visualTopOffset}
                          onOnceComplete={handleGifOnceComplete}
                          className="pointer-events-none h-full w-full select-none object-contain object-top drop-shadow-lg"
                        />
                      </div>
                    </div>
                  ) : (
                    /* Solo / Scale L2: pastel inner card with 64px icon anchored 28px from TOP */
                    <div
                      style={{
                        background: meta.innerCardBg,
                        boxShadow:
                          "inset 0 1px 0 rgba(255,255,255,0.9), 0 14px 30px -10px rgba(15,23,42,0.16)",
                      }}
                      className="flex h-[132px] w-[176px] items-start justify-center rounded-3xl border border-white/85 pt-5 md:h-[140px] md:w-[178px] md:pt-5 lg:h-[168px] lg:w-[212px] lg:pt-6 xl:h-[190px] xl:w-[240px] xl:pt-7"
                    >
                      {isSolo ? (
                        <GraduationCap
                          aria-hidden="true"
                          className="size-12 text-[#6D5BFF] drop-shadow-[0_6px_12px_rgba(109,91,255,0.28)] lg:size-14 xl:size-16"
                          strokeWidth={1.8}
                        />
                      ) : (
                        <Building2
                          aria-hidden="true"
                          className="size-12 text-[#16A34A] drop-shadow-[0_6px_12px_rgba(22,163,74,0.28)] lg:size-14 xl:size-16"
                          strokeWidth={1.8}
                        />
                      )}
                    </div>
                  )}
                </motion.div>
              </motion.div>
            </div>

            {/* L3: Continuous curved front pocket body with overlapping lip (z-30) */}
            <div
              style={{
                filter:
                  isHovered && !isBusiness
                    ? svgPalette.hoverDropShadow
                    : svgPalette.dropShadow,
              }}
              className="relative z-30 h-full w-full transition-[filter] duration-200"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 400 330"
                fill="none"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
              >
                <defs>
                  <linearGradient
                    id={`pocket-grad-${uid}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={svgPalette.bodyTop} />
                    <stop offset="100%" stopColor={svgPalette.bodyBottom} />
                  </linearGradient>
                  <linearGradient
                    id={`lip-depth-${uid}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Front pocket body with smooth curved top lip */}
                <path
                  d="M 0 34 C 0 10, 14 2, 38 4 C 130 16, 270 16, 362 4 C 386 2, 400 10, 400 34 L 400 298 Q 400 330, 368 330 L 32 330 Q 0 330, 0 298 Z"
                  fill={`url(#pocket-grad-${uid})`}
                  stroke={svgPalette.bodyStroke}
                  strokeWidth={svgPalette.bodyStrokeWidth}
                  vectorEffect="non-scaling-stroke"
                />

                {/* Soft inner highlight band right below the curved front lip */}
                <path
                  d="M 4 32 C 4 12, 16 5, 38 7 C 130 19, 270 19, 362 7 C 384 5, 396 12, 396 32 L 396 50 C 396 30, 384 23, 362 25 C 270 37, 130 37, 38 25 C 16 23, 4 30, 4 50 Z"
                  fill={`url(#lip-depth-${uid})`}
                />

                {/* Visible front overlapping lip highlight along the mouth curve */}
                <path
                  d="M 10 15 C 18 6, 28 3.5, 38 4.5 C 130 16.5, 270 16.5, 362 4.5 C 372 3.5, 382 6, 390 15"
                  stroke={svgPalette.lipHighlight}
                  strokeWidth="2"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />

                {/* 1.5px dashed stitching border inset 12px following the curved pocket */}
                <path
                  d="M 12 36 C 12 20, 22 14, 40 16 C 132 28, 268 28, 360 16 C 378 14, 388 20, 388 36 L 388 296 Q 388 318, 366 318 L 34 318 Q 12 318, 12 296 Z"
                  stroke={meta.stitchColor}
                  strokeWidth="1.5"
                  strokeDasharray="5 5"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              {/* L4: Wallet Content (z-40) */}
              <div className="relative z-40 flex h-full flex-col justify-between p-5 pt-7 md:p-5 md:pt-7 lg:p-6 lg:pt-8 xl:p-7 xl:pt-9">
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.9)",
                      color: meta.pillText,
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-xs"
                  >
                    <PillIcon
                      className="size-3.5"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                    <span>{plan.planName}</span>
                  </span>

                  {/* 44px circular arrow button: rotation driven strictly by isPopupOpen */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-full shadow-sm transition-transform duration-200 lg:size-11",
                      isBusiness ? "bg-[#FF5A1F] text-white" : "bg-white",
                      !isPopupOpen &&
                        "[@media(hover:hover)_and_(pointer:fine)]:group-hover/wallet:translate-x-[3px]"
                    )}
                    style={!isBusiness ? { color: meta.accentHex } : undefined}
                  >
                    <ArrowRight
                      className={cn(
                        "size-4 transition-transform duration-200 lg:size-5",
                        isPopupOpen ? "-rotate-90" : "rotate-0"
                      )}
                      strokeWidth={2.3}
                    />
                  </span>
                </div>

                <div className="mt-auto">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-3xl font-extrabold tabular-nums tracking-tight text-[#0F172A] md:text-4xl xl:text-5xl">
                      ₹{plan.monthlyPrice.toLocaleString("en-IN")}
                    </span>
                    <span className="text-sm font-medium text-[#64748B] xl:text-base">
                      /month
                    </span>
                  </div>

                  {/* Full 2-line description, never truncated */}
                  <p className="mt-2 text-[13.5px] font-medium leading-[1.35] text-[#0F172A]/85 md:text-[13.5px] lg:text-[14.5px] xl:text-[16px]">
                    {meta.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Outer standing persona for Solo (left) & Scale (right) on md+ (z-50, pointer-events-none, >= 16px clear of arrow button) */}
            {!isBusiness && isDesktopOrTablet && (
              <motion.div
                aria-hidden="true"
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, scale: 0.92, y: 20 }
                }
                animate={
                  isInView
                    ? {
                        opacity: 1,
                        scale: 1,
                        y: personaHop
                          ? PRICING_WALLET_CONFIG.jump.personaHopY
                          : 0,
                      }
                    : { opacity: 0, scale: 0.92, y: 20 }
                }
                transition={
                  personaHop
                    ? PRICING_WALLET_CONFIG.jump.personaHopSpring
                    : {
                        duration: shouldReduceMotion ? 0 : 0.45,
                        delay: shouldReduceMotion ? 0 : walletDelay + 0.38,
                        ease: PRICING_WALLET_CONFIG.entrance.ease,
                      }
                }
                style={{
                  aspectRatio: `${meta.persona.width} / ${meta.persona.height}`,
                }}
                className={cn(
                  "pointer-events-none absolute bottom-0 z-50 hidden select-none md:block",
                  "h-[220px] lg:h-[300px] xl:h-[355px]",
                  isSolo
                    ? "-left-[56px] lg:-left-[78px] xl:-left-[88px]"
                    : "-right-[72px] lg:-right-[96px] xl:-right-[112px]"
                )}
              >
                <PersonaGif
                  src={meta.persona.src}
                  stillSrc={meta.persona.stillSrc}
                  mode={gifMode}
                  afterOnce={PRICING_WALLET_CONFIG.afterOnce}
                  fallbackDurationMs={meta.persona.gifDurationMs}
                  restartToken={gifRestartToken}
                  reducedMotion={shouldReduceMotion}
                  visualCenterOffsetX={0}
                  visualTopOffset={meta.persona.visualTopOffset}
                  onOnceComplete={handleGifOnceComplete}
                  className="pointer-events-none h-full w-full select-none object-contain object-bottom drop-shadow-xl"
                />
              </motion.div>
            )}

            {/* Mobile (< md) persona perched at top-right corner clear of the right arrow button */}
            {!isBusiness && (
              <div
                aria-hidden="true"
                style={{
                  aspectRatio: `${meta.persona.width} / ${meta.persona.height}`,
                }}
                className="pointer-events-none absolute -top-[84px] right-16 z-50 h-[110px] select-none md:hidden"
              >
                <PersonaGif
                  src={meta.persona.src}
                  stillSrc={meta.persona.stillSrc}
                  mode={gifMode}
                  afterOnce={PRICING_WALLET_CONFIG.afterOnce}
                  fallbackDurationMs={meta.persona.gifDurationMs}
                  restartToken={gifRestartToken}
                  reducedMotion={shouldReduceMotion}
                  visualCenterOffsetX={0}
                  visualTopOffset={meta.persona.visualTopOffset}
                  onOnceComplete={handleGifOnceComplete}
                  className="pointer-events-none h-full w-full select-none object-contain object-bottom drop-shadow-lg"
                />
              </div>
            )}
          </motion.div>
        </button>
      </motion.div>
    );
  }
);
