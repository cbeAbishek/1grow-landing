"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  ChartNoAxesCombined,
  GraduationCap,
  TrendingUp,
  User,
} from "lucide-react";
import type { PricingPersona } from "@/data/pricing";
import { cn } from "@/lib/utils";
import {
  PersonaPlayer,
  preloadPersonaMedia,
  type PersonaMode,
} from "./PersonaPlayer";
import { SparkBurst } from "./SparkBurst";
import {
  PRICING_WALLET_CONFIG,
  WALLET_PLAN_META,
  type WalletPlanId,
} from "./pricingWalletConfig";

interface WalletCardProps {
  plan: PricingPersona;
  index: number;
  /** Derived directly from openPlanId === plan.id */
  isActive: boolean;
  popoverId: string;
  isInView: boolean;
  shouldReduceMotion: boolean;
  onSelect: (planId: string) => void;
  mobileOrderClass: string;
}

type WalletAnimPhase = "idle" | "anticipation" | "jumping" | "out" | "impact";
type LocalPersonaPhase = "rest" | "playing" | "done";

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
    ambientShadow: string;
    hoverAmbientShadow: string;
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
    ambientShadow: "0 20px 34px -8px rgba(15, 23, 42, 0.16)",
    hoverAmbientShadow: "0 26px 40px -8px rgba(15, 23, 42, 0.22)",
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
    ambientShadow: "0 26px 46px -8px rgba(255, 90, 31, 0.34)",
    hoverAmbientShadow: "0 30px 52px -8px rgba(255, 90, 31, 0.42)",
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
    ambientShadow: "0 20px 34px -8px rgba(15, 23, 42, 0.16)",
    hoverAmbientShadow: "0 26px 40px -8px rgba(15, 23, 42, 0.22)",
  },
};

export const WalletCard = forwardRef<HTMLButtonElement, WalletCardProps>(
  function WalletCard(
    {
      plan,
      index,
      isActive,
      popoverId,
      isInView,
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
    const [shouldPreload, setShouldPreload] = useState(false);
    const [phase, setPhase] = useState<WalletAnimPhase>("idle");
    const [isBursting, setIsBursting] = useState(false);
    const [burstKey, setBurstKey] = useState(0);
    const [personaHop, setPersonaHop] = useState(false);

    // Local persona phase combined with openPlanId === plan.id (isActive):
    // mode(plan) = !isActive ? "rest" : personaPhase === "playing" ? "once" : personaPhase === "done" ? "hold" : "rest"
    const [personaPhase, setPersonaPhase] = useState<LocalPersonaPhase>("rest");
    const [restartToken, setRestartToken] = useState(0);

    const prevActiveRef = useRef(isActive);
    const timersRef = useRef<number[]>([]);
    const hopTimerRef = useRef<number | undefined>(undefined);

    const clearTimers = useCallback(() => {
      for (const id of timersRef.current) window.clearTimeout(id);
      timersRef.current = [];
      if (hopTimerRef.current !== undefined) {
        window.clearTimeout(hopTimerRef.current);
        hopTimerRef.current = undefined;
      }
    }, []);

    useEffect(() => clearTimers, [clearTimers]);

    useEffect(() => {
      const wasActive = prevActiveRef.current;
      prevActiveRef.current = isActive;

      if (wasActive === isActive) return;
      clearTimers();

      if (isActive) {
        // Guard 2 & 4: opening/re-opening starts one-shot from frame 0 (unless reduced motion)
        setPersonaPhase(shouldReduceMotion ? "rest" : "playing");
        if (!shouldReduceMotion) {
          setRestartToken((t) => t + 1);
        }
      } else {
        // Guard 2 & 3: closing or switching plans returns immediately to rest still
        setPersonaPhase("rest");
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

        const t1 = window.setTimeout(() => {
          setPhase("jumping");
        }, PRICING_WALLET_CONFIG.jump.anticipationMs);

        const t2 = window.setTimeout(() => {
          setBurstKey((k) => k + 1);
          setIsBursting(true);
        }, PRICING_WALLET_CONFIG.jump.anticipationMs + 210);

        const t3 = window.setTimeout(() => {
          setPhase("out");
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

    // Wrapper reaction hop synced strictly to one-shot start (none at rest, none under reduced-motion)
    const handlePersonaOnceStart = useCallback(() => {
      if (shouldReduceMotion) return;
      if (hopTimerRef.current !== undefined) {
        window.clearTimeout(hopTimerRef.current);
      }
      setPersonaHop(true);
      hopTimerRef.current = window.setTimeout(() => {
        setPersonaHop(false);
        hopTimerRef.current = undefined;
      }, 360);
    }, [shouldReduceMotion]);

    const handlePersonaOnceComplete = useCallback(() => {
      setPersonaPhase(
        PRICING_WALLET_CONFIG.afterOnce === "rest" ? "rest" : "done"
      );
    }, []);

    const triggerPreload = useCallback(() => {
      setShouldPreload(true);
      preloadPersonaMedia(meta.persona.basePath);
    }, [meta.persona.basePath]);

    // Single source of truth formula from B.2
    const personaMode: PersonaMode = !isActive
      ? "rest"
      : personaPhase === "playing"
        ? "once"
        : personaPhase === "done"
          ? "hold"
          : "rest";

    const PillIcon = isBusiness
      ? Building2
      : key === "complete"
        ? TrendingUp
        : User;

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

    const { placements, visualCenterShiftPx, visualTopShiftPx } = meta.persona;
    const businessSide = PRICING_WALLET_CONFIG.businessPersonaSide;
    const mobilePeekSide = PRICING_WALLET_CONFIG.mobilePeek[key];
    const personaSide = isBusiness
      ? businessSide
      : isSolo
        ? "left"
        : "right";

    const personaCssVars = {
      "--p-w-mob": `${placements.mobile.width}px`,
      "--p-h-mob": `${placements.mobile.height}px`,
      "--p-top-mob": `${(placements.mobile.topPx ?? 0) + visualTopShiftPx(placements.mobile.height)}px`,
      "--p-edge-mob": `${placements.mobile.edgeOffsetPx + (mobilePeekSide === "left" ? -1 : 1) * visualCenterShiftPx(placements.mobile.width)}px`,

      "--p-w-md": `${placements.md.width}px`,
      "--p-h-md": `${placements.md.height}px`,
      "--p-top-md": `${(placements.md.topPx ?? 0) + visualTopShiftPx(placements.md.height)}px`,
      "--p-edge-md": `${placements.md.edgeOffsetPx + (mobilePeekSide === "left" ? -1 : 1) * visualCenterShiftPx(placements.md.width)}px`,

      "--p-w-lg": `${placements.lg.width}px`,
      "--p-h-lg": `${placements.lg.height}px`,
      "--p-top-lg": `${(placements.lg.topPx ?? 0) + visualTopShiftPx(placements.lg.height)}px`,
      "--p-edge-lg": `${placements.lg.edgeOffsetPx}px`,

      "--p-w-xl": `${placements.xl.width}px`,
      "--p-h-xl": `${placements.xl.height}px`,
      "--p-top-xl": `${(placements.xl.topPx ?? 0) + visualTopShiftPx(placements.xl.height)}px`,
      "--p-edge-xl": `${placements.xl.edgeOffsetPx}px`,

      "--p-w-wide": `${placements.xlWide.width}px`,
      "--p-h-wide": `${placements.xlWide.height}px`,
      "--p-top-wide": `${(placements.xlWide.topPx ?? 0) + visualTopShiftPx(placements.xlWide.height)}px`,
      "--p-edge-wide": `${placements.xlWide.edgeOffsetPx}px`,

      "--p-w-2xl": `${placements.xxl.width}px`,
      "--p-h-2xl": `${placements.xxl.height}px`,
      "--p-top-2xl": `${(placements.xxl.topPx ?? 0) + visualTopShiftPx(placements.xxl.height)}px`,
      "--p-edge-2xl": `${placements.xxl.edgeOffsetPx}px`,
    } as CSSProperties;

    const personaPlacementClasses = isBusiness
      ? cn(
          "pricing-wallet-persona z-20",
          "w-[var(--p-w-mob)] h-[var(--p-h-mob)] top-[var(--p-top-mob)]",
          "md:w-[var(--p-w-md)] md:h-[var(--p-h-md)] md:top-[var(--p-top-md)]",
          "lg:w-[var(--p-w-lg)] lg:h-[var(--p-h-lg)] lg:top-[var(--p-top-lg)]",
          "xl:w-[var(--p-w-xl)] xl:h-[var(--p-h-xl)] xl:top-[var(--p-top-xl)]",
          "2xl:w-[var(--p-w-2xl)] 2xl:h-[var(--p-h-2xl)] 2xl:top-[var(--p-top-2xl)]",
          businessSide === "right"
            ? "right-[var(--p-edge-mob)] md:right-[var(--p-edge-md)] lg:right-[var(--p-edge-lg)] xl:right-[var(--p-edge-xl)] 2xl:right-[var(--p-edge-2xl)]"
            : "left-[var(--p-edge-mob)] md:left-[var(--p-edge-md)] lg:left-[var(--p-edge-lg)] xl:left-[var(--p-edge-xl)] 2xl:left-[var(--p-edge-2xl)]"
        )
      : cn(
          // < lg: top-edge peeker inside wallet bounds (z-20 behind z-30 wallet body)
          // >= lg: standing outer persona (z-50 anchored at bottom-0)
          "pricing-wallet-persona z-20 lg:z-50",
          "w-[var(--p-w-mob)] h-[var(--p-h-mob)] top-[var(--p-top-mob)]",
          "md:w-[var(--p-w-md)] md:h-[var(--p-h-md)] md:top-[var(--p-top-md)]",
          "lg:top-auto lg:bottom-0 lg:w-[var(--p-w-lg)] lg:h-[var(--p-h-lg)]",
          "xl:w-[var(--p-w-xl)] xl:h-[var(--p-h-xl)]",
          "2xl:w-[var(--p-w-2xl)] 2xl:h-[var(--p-h-2xl)]",
          isSolo
            ? "left-[var(--p-edge-mob)] md:left-[var(--p-edge-md)] lg:left-[var(--p-edge-lg)] xl:left-[var(--p-edge-xl)] 2xl:left-[var(--p-edge-2xl)]"
            : "right-[var(--p-edge-mob)] md:right-[var(--p-edge-md)] lg:right-[var(--p-edge-lg)] xl:right-[var(--p-edge-xl)] 2xl:right-[var(--p-edge-2xl)]"
        );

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
          "relative mx-auto w-full max-w-[360px] md:max-w-none",
          mobileOrderClass,
          isBusiness ? "z-20 md:-translate-y-3 md:scale-[1.04]" : "z-10"
        )}
      >
        <button
          ref={ref}
          type="button"
          data-wallet-id={plan.id}
          aria-expanded={isActive}
          aria-controls={popoverId}
          aria-haspopup="dialog"
          onClick={() => onSelect(plan.id)}
          onMouseEnter={() => {
            setIsHovered(true);
            triggerPreload();
          }}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={triggerPreload}
          onTouchStart={triggerPreload}
          className={cn(
            "group/wallet relative block w-full cursor-pointer rounded-[32px] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-4",
            "pt-[96px] md:pt-[86px] lg:pt-[102px] xl:pt-[124px] 2xl:pt-[132px]",
            "[@media(hover:hover)_and_(pointer:fine)]:transition-transform [@media(hover:hover)_and_(pointer:fine)]:duration-200 [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-1.5"
          )}
        >
          {/* Single isolation wrapper: L1 rim (z-10), L2 inner card & peeking personas (z-20), L3 body (z-30), L4 content (z-40), desktop standing outer personas (lg:z-50) */}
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
            className="relative isolate h-[240px] w-full md:h-[225px] lg:h-[275px] xl:h-[320px] 2xl:h-[330px]"
          >
            {/* L1: Continuous semi-elliptical pouch opening & recessed inner shadow (z-10) */}
            <svg
              aria-hidden="true"
              viewBox="0 0 400 92"
              fill="none"
              preserveAspectRatio="none"
              className="pointer-events-none absolute -top-[24px] left-0 right-0 z-10 h-[62px] w-full md:-top-[26px] md:h-[68px] lg:-top-[31px] lg:h-[80px] xl:-top-[35px] xl:h-[88px] 2xl:-top-[36px] 2xl:h-[92px]"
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

              <path
                d="M 0 92 L 0 68 C 0 28, 85 4, 200 4 C 315 4, 400 28, 400 68 L 400 92 Z"
                fill={`url(#rim-grad-${uid})`}
              />
              <path
                d="M 4 92 L 4 68 C 4 30, 88 7, 200 7 C 312 7, 396 30, 396 68 L 396 92 Z"
                fill={`url(#rim-cavity-${uid})`}
              />
              <path
                d="M 1 68 C 1 29, 86 4.5, 200 4.5 C 314 4.5, 399 29, 399 68"
                stroke={svgPalette.rimStroke}
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* L2: Identical shrunk inner card geometry across Solo, Business, and Scale (z-20) */}
            <div
              style={{ top: "var(--wallet-card-top)" }}
              className="pointer-events-none absolute inset-x-0 z-20 flex justify-center"
            >
              <motion.div
                initial={shouldReduceMotion ? { y: 0 } : { y: 70 }}
                animate={isInView ? { y: 0 } : { y: 70 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.55,
                  delay: shouldReduceMotion ? 0 : walletDelay + 0.22,
                  ease: PRICING_WALLET_CONFIG.entrance.ease,
                }}
                style={{ width: "var(--wallet-card-w)" }}
                className="flex justify-center"
              >
                <motion.div
                  animate={innerCardAnimate}
                  transition={innerCardTransition}
                  style={{
                    willChange: isActiveMotion ? "transform" : "auto",
                  }}
                  className="relative w-full"
                >
                  <SparkBurst
                    active={isBursting}
                    burstKey={burstKey}
                    color={meta.accentHex}
                    shouldReduceMotion={shouldReduceMotion}
                    onComplete={handleBurstComplete}
                  />

                  <div
                    data-wallet-inner-card
                    style={{
                      height: "var(--wallet-card-h)",
                      background: meta.innerCardBg,
                      boxShadow:
                        "inset 0 1px 0 rgba(255,255,255,0.9), 0 14px 30px -10px rgba(15,23,42,0.16)",
                    }}
                    className="flex w-full items-start justify-center rounded-3xl border border-white/85 pt-5 md:pt-4 lg:pt-5 xl:pt-6 2xl:pt-7"
                  >
                    {isSolo ? (
                      <GraduationCap
                        aria-hidden="true"
                        className="size-12 text-[#6D5BFF] drop-shadow-[0_6px_12px_rgba(109,91,255,0.28)] lg:size-14 xl:size-16"
                        strokeWidth={1.8}
                      />
                    ) : isBusiness ? (
                      <ChartNoAxesCombined
                        aria-hidden="true"
                        className="size-12 text-[#FF5A1F] drop-shadow-[0_6px_12px_rgba(255,90,31,0.28)] lg:size-14 xl:size-16"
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
                </motion.div>
              </motion.div>
            </div>

            {/* L3: Continuous curved front pocket body with overlapping lip (z-30) - zero CSS filter/backdrop-filter */}
            <div className="relative z-30 h-full w-full">
              <div
                aria-hidden="true"
                style={{
                  boxShadow:
                    isHovered && !isBusiness
                      ? svgPalette.hoverAmbientShadow
                      : svgPalette.ambientShadow,
                }}
                className="pointer-events-none absolute inset-x-1 bottom-0 top-4 -z-10 rounded-[32px] transition-shadow duration-200"
              />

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

                <path
                  d="M 0 34 C 0 10, 14 2, 38 4 C 130 16, 270 16, 362 4 C 386 2, 400 10, 400 34 L 400 298 Q 400 330, 368 330 L 32 330 Q 0 330, 0 298 Z"
                  fill={`url(#pocket-grad-${uid})`}
                  stroke={svgPalette.bodyStroke}
                  strokeWidth={svgPalette.bodyStrokeWidth}
                  vectorEffect="non-scaling-stroke"
                />

                <path
                  d="M 4 32 C 4 12, 16 5, 38 7 C 130 19, 270 19, 362 7 C 384 5, 396 12, 396 32 L 396 50 C 396 30, 384 23, 362 25 C 270 37, 130 37, 38 25 C 16 23, 4 30, 4 50 Z"
                  fill={`url(#lip-depth-${uid})`}
                />

                <path
                  d="M 10 15 C 18 6, 28 3.5, 38 4.5 C 130 16.5, 270 16.5, 362 4.5 C 372 3.5, 382 6, 390 15"
                  stroke={svgPalette.lipHighlight}
                  strokeWidth="2"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />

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
              <div
                className={cn(
                  "relative z-40 flex h-full flex-col justify-between p-5 pt-7 md:p-4 md:pt-6 lg:p-6 lg:pt-8 xl:p-7 xl:pt-9",
                  isSolo && "lg:pl-9 xl:pl-10",
                  key === "complete" && "lg:pr-9 xl:pr-10"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.9)",
                      color: meta.pillText,
                    }}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold shadow-xs lg:px-3"
                  >
                    <PillIcon
                      className="size-3.5 shrink-0"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                    <span>{plan.planName}</span>
                  </span>

                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-full shadow-sm transition-transform duration-200 lg:size-11",
                      isBusiness ? "bg-[#FF5A1F] text-white" : "bg-white",
                      !isActive &&
                        "[@media(hover:hover)_and_(pointer:fine)]:group-hover/wallet:translate-x-[3px]"
                    )}
                    style={!isBusiness ? { color: meta.accentHex } : undefined}
                  >
                    <ArrowRight
                      className={cn(
                        "size-4 transition-transform duration-200 lg:size-5",
                        isActive ? "-rotate-90" : "rotate-0"
                      )}
                      strokeWidth={2.3}
                    />
                  </span>
                </div>

                <div className="mt-auto">
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-3xl font-extrabold tabular-nums tracking-tight text-[#0F172A] md:text-4xl xl:text-[44px] 2xl:text-5xl">
                      ₹{plan.monthlyPrice.toLocaleString("en-IN")}
                    </span>
                    <span className="text-sm font-medium text-[#64748B] xl:text-base">
                      /month
                    </span>
                  </div>

                  <p className="mt-2 text-[13.5px] font-medium leading-[1.35] text-[#0F172A]/85 md:text-[13px] lg:text-[14px] xl:text-[15px] 2xl:text-[16px]">
                    {meta.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Single responsive persona mount per wallet: CSS classes/vars switch < lg peeker vs >= lg placement */}
            <div
              aria-hidden="true"
              data-side={personaSide}
              style={personaCssVars}
              className={cn(
                "pointer-events-none absolute select-none",
                personaPlacementClasses
              )}
            >
              {/* Static soft radial ground shadow for desktop standing outer personas (no CSS filter) */}
              {!isBusiness && (
                <div
                  aria-hidden="true"
                  style={{
                    background:
                      "radial-gradient(ellipse at center, rgba(15, 23, 42, 0.18) 0%, rgba(15, 23, 42, 0) 70%)",
                  }}
                  className="pointer-events-none absolute -bottom-1.5 left-1/2 hidden h-3.5 w-[76%] -translate-x-1/2 rounded-full lg:block"
                />
              )}

              {/* Isolated motion wrapper around PersonaPlayer (reaction hop only on one-shot start, never at rest) */}
              <motion.div
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, scale: 0.94, y: 16 }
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
                    : { opacity: 0, scale: 0.94, y: 16 }
                }
                transition={
                  personaHop
                    ? PRICING_WALLET_CONFIG.jump.personaHopSpring
                    : {
                        duration: shouldReduceMotion ? 0 : 0.45,
                        delay: shouldReduceMotion ? 0 : walletDelay + 0.32,
                        ease: PRICING_WALLET_CONFIG.entrance.ease,
                      }
                }
                transformTemplate={({ y, scale }) => {
                  const ty =
                    typeof y === "number"
                      ? Math.round(y)
                      : parseInt(String(y ?? 0), 10) || 0;
                  const s = scale ?? 1;
                  return `translate3d(0px, ${ty}px, 0px) scale(${s})`;
                }}
                style={{
                  willChange: personaHop || !isInView ? "transform" : "auto",
                  contain: "layout paint",
                }}
                className="relative h-full w-full"
              >
                <PersonaPlayer
                  basePath={meta.persona.basePath}
                  manifest={meta.persona.manifest}
                  mode={personaMode}
                  restartToken={restartToken}
                  reducedMotion={shouldReduceMotion}
                  preload={shouldPreload}
                  onOnceStart={handlePersonaOnceStart}
                  onOnceComplete={handlePersonaOnceComplete}
                  className={cn(
                    "pointer-events-none absolute inset-0 h-full w-full select-none object-contain",
                    isBusiness ? "object-top" : "object-top lg:object-bottom"
                  )}
                />
              </motion.div>
            </div>
          </motion.div>
        </button>
      </motion.div>
    );
  }
);
