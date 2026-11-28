"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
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
  preloadMascotMedia,
  type PersonaMode,
} from "./PersonaPlayer";
import { SparkBurst } from "./SparkBurst";
import {
  computeMascotCqwBox,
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

const WALLET_SURFACE_PALETTE: Record<
  WalletPlanId,
  {
    rimShadow: string;
    bodyBorder: string;
    bodyShadow: string;
    bodyHoverShadow: string;
    lipHighlight: string;
  }
> = {
  solo: {
    rimShadow: "inset 0 -8px 16px rgba(15, 23, 42, 0.10)",
    bodyBorder: "1.5px solid rgba(255, 255, 255, 0.88)",
    bodyShadow:
      "inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 20px 36px -10px rgba(15, 23, 42, 0.14)",
    bodyHoverShadow:
      "inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 26px 42px -10px rgba(15, 23, 42, 0.20)",
    lipHighlight: "rgba(255, 255, 255, 0.95)",
  },
  business: {
    rimShadow: "inset 0 -8px 16px rgba(15, 23, 42, 0.12)",
    bodyBorder: "2px solid #FF7A33",
    bodyShadow:
      "inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 22px 46px -10px rgba(255, 90, 31, 0.32)",
    bodyHoverShadow:
      "inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 28px 52px -10px rgba(255, 90, 31, 0.40)",
    lipHighlight: "rgba(255, 255, 255, 0.95)",
  },
  complete: {
    rimShadow: "inset 0 -8px 16px rgba(15, 23, 42, 0.10)",
    bodyBorder: "1.5px solid rgba(255, 255, 255, 0.88)",
    bodyShadow:
      "inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 20px 36px -10px rgba(15, 23, 42, 0.14)",
    bodyHoverShadow:
      "inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 26px 42px -10px rgba(15, 23, 42, 0.20)",
    lipHighlight: "rgba(255, 255, 255, 0.95)",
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
    const palette = WALLET_SURFACE_PALETTE[key];
    const isBusiness = key === "business";
    const isSolo = key === "solo";

    const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");

    const [isHovered, setIsHovered] = useState(false);
    const [phase, setPhase] = useState<WalletAnimPhase>("idle");
    const [isBursting, setIsBursting] = useState(false);
    const [burstKey, setBurstKey] = useState(0);
    const [personaHop, setPersonaHop] = useState(false);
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
        setPersonaPhase(shouldReduceMotion ? "rest" : "playing");
        if (!shouldReduceMotion) {
          setRestartToken((t) => t + 1);
        }
      } else {
        setPersonaPhase("rest");
      }

      if (shouldReduceMotion) {
        setPhase(isActive ? "out" : "idle");
        setPersonaHop(false);
        setIsBursting(false);
        return;
      }

      if (isActive) {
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
      preloadMascotMedia(meta.mascot);
    }, [meta.mascot]);

    const personaMode: PersonaMode = !isActive
      ? "rest"
      : personaPhase === "playing"
        ? "once"
        : personaPhase === "done"
          ? "hold"
          : "rest";

    const mascotBox = useMemo(
      () => computeMascotCqwBox(meta.mascot, meta.mascotLayout),
      [meta.mascot, meta.mascotLayout]
    );

    const PillIcon = isBusiness
      ? Building2
      : key === "complete"
        ? TrendingUp
        : User;

    const CardIllustIcon = isSolo
      ? GraduationCap
      : isBusiness
        ? ChartNoAxesCombined
        : Building2;

    const walletDelay = index * PRICING_WALLET_CONFIG.entrance.walletStaggerSec;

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

    const peekGroupAnimate = shouldReduceMotion
      ? {
          y: isActive ? PRICING_WALLET_CONFIG.jump.openRest : 0,
          rotate: 0,
          scale: 1,
        }
      : phase === "jumping"
        ? {
            y: PRICING_WALLET_CONFIG.jump.jumpPeak,
            rotate: -3,
            scale: PRICING_WALLET_CONFIG.jump.peakScale,
          }
        : phase === "out"
          ? {
              y: PRICING_WALLET_CONFIG.jump.openRest,
              rotate: 0,
              scale: 1,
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

    const peekGroupTransition = shouldReduceMotion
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
          "pricing-wallet-container relative mx-auto w-full max-w-[440px] lg:max-w-none",
          mobileOrderClass,
          isBusiness ? "z-20 lg:-translate-y-3 lg:scale-[1.03]" : "z-10"
        )}
      >
        <button
          ref={ref}
          type="button"
          data-wallet-id={plan.id}
          aria-expanded={isActive}
          aria-controls={popoverId}
          aria-haspopup="dialog"
          aria-label={`${plan.planName} — ₹${plan.monthlyPrice.toLocaleString("en-IN")}/month. ${isActive ? "Close" : "Inspect"} plan details.`}
          onClick={() => onSelect(plan.id)}
          onMouseEnter={() => {
            setIsHovered(true);
            triggerPreload();
          }}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={triggerPreload}
          className={cn(
            "group/wallet relative block w-full cursor-pointer pt-[52cqw] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-4",
            "[@media(hover:hover)_and_(pointer:fine)]:transition-transform [@media(hover:hover)_and_(pointer:fine)]:duration-200 [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-1.5"
          )}
        >
          <motion.div
            animate={walletScaleAnimate}
            transition={PRICING_WALLET_CONFIG.jump.dropSpring}
            style={{ transformOrigin: "50% 100%" }}
            className="relative isolate w-full"
          >
            {/* L1: Back pouch rim peeking behind inner card & mascot (z-10) */}
            <div
              aria-hidden="true"
              style={{
                background: meta.rimGradient,
                boxShadow: palette.rimShadow,
              }}
              className="pointer-events-none absolute -top-[7.5cqw] inset-x-0 z-10 h-[18cqw] rounded-t-[9cqw] border-t border-white/80"
            >
              <div
                style={{
                  background:
                    "linear-gradient(180deg, rgba(15, 23, 42, 0.14) 0%, rgba(15, 23, 42, 0.04) 55%, rgba(15, 23, 42, 0.18) 100%)",
                }}
                className="h-full w-full rounded-t-[9cqw]"
              />
            </div>

            {/* L2 + L2.5: Unified Peek Group jumping together behind L3 front body (z-20) */}
            <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
              <motion.div
                initial={shouldReduceMotion ? { y: 0 } : { y: 70 }}
                animate={isInView ? { y: 0 } : { y: 70 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.55,
                  delay: shouldReduceMotion ? 0 : walletDelay + 0.22,
                  ease: PRICING_WALLET_CONFIG.entrance.ease,
                }}
                className="relative w-full"
              >
                <motion.div
                  animate={peekGroupAnimate}
                  transition={peekGroupTransition}
                  style={{ transformOrigin: "50% 0%" }}
                  className="relative w-full"
                >
                  {/* One-shot celebration burst above the card/mascot */}
                  <div className="pointer-events-none absolute inset-x-0 -top-[42cqw] flex justify-center">
                    <SparkBurst
                      active={isBursting}
                      burstKey={burstKey}
                      color={meta.accentHex}
                      shouldReduceMotion={shouldReduceMotion}
                      onComplete={handleBurstComplete}
                    />
                  </div>

                  {/* L2: Tinted rounded-top inner card (77cqw wide, 46cqw tall, 33cqw visible above lip) */}
                  <div
                    data-wallet-inner-card
                    style={{
                      background: meta.innerCardBg,
                      boxShadow:
                        "inset 0 1px 0 rgba(255, 255, 255, 0.95), inset 0 -10px 16px -6px rgba(15, 23, 42, 0.10), 0 10px 24px -10px rgba(15, 23, 42, 0.12)",
                    }}
                    className="relative -top-[33cqw] z-10 mx-auto h-[46cqw] w-[77cqw] rounded-t-[6.5cqw] rounded-b-[2.5cqw] border-x border-t border-white/90"
                  >
                    <div
                      style={{
                        left: `${meta.iconCenterXPct}%`,
                        top: `${meta.iconCenterYCqw}cqw`,
                        color: meta.accentHex,
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2"
                    >
                      <CardIllustIcon
                        aria-hidden="true"
                        className="size-[max(56px,17cqw)]"
                        strokeWidth={1.75}
                      />
                    </div>
                  </div>

                  {/* L2.5: Robot Mascot positioned strictly by visible bbox in cqw (z-20 in front of card, behind L3 z-30) */}
                  <div
                    data-wallet-mascot={key}
                    className="pointer-events-none absolute inset-x-0 top-0 z-20"
                  >
                    {/* Subtle static ground contact ellipse at lip (no CSS filter) */}
                    <div
                      aria-hidden="true"
                      style={{
                        left: `${mascotBox.centerXCqw}cqw`,
                        background:
                          "radial-gradient(ellipse at center, rgba(15, 23, 42, 0.18) 0%, rgba(15, 23, 42, 0) 72%)",
                      }}
                      className="absolute -top-[2.2cqw] h-[4.4cqw] w-[34cqw] -translate-x-1/2 rounded-full"
                    />

                    {/* Outer motion wrapper for subtle click reaction hop; never transform <img> directly */}
                    <motion.div
                      animate={{
                        y:
                          personaHop && !shouldReduceMotion
                            ? PRICING_WALLET_CONFIG.jump.personaHopY
                            : 0,
                      }}
                      transition={PRICING_WALLET_CONFIG.jump.personaHopSpring}
                      className="relative w-full"
                    >
                      <div
                        style={{
                          left: `${mascotBox.imgLeftCqw}cqw`,
                          top: `${mascotBox.imgTopCqw}cqw`,
                          width: `${mascotBox.imgWidthCqw}cqw`,
                          height: `${mascotBox.imgHeightCqw}cqw`,
                        }}
                        className="absolute"
                      >
                        <PersonaPlayer
                          manifest={meta.mascot}
                          mode={personaMode}
                          restartToken={restartToken}
                          reducedMotion={shouldReduceMotion}
                          sizes="(min-width: 1024px) 32vw, 78vw"
                          onOnceStart={handlePersonaOnceStart}
                          onOnceComplete={handlePersonaOnceComplete}
                        />
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              </motion.div>
            </div>

            {/* L3: Front Wallet Pocket Body (z-30, covers mascot lower fold; no filter/backdrop-filter) */}
            <div
              data-wallet-body
              style={{
                background: meta.walletGradient,
                border: palette.bodyBorder,
                boxShadow: isHovered
                  ? palette.bodyHoverShadow
                  : palette.bodyShadow,
              }}
              className="relative z-30 h-[79cqw] w-full rounded-[9cqw] transition-shadow duration-200"
            >
              {/* Crisp 1px white lip highlight across top edge */}
              <div
                aria-hidden="true"
                style={{ backgroundColor: palette.lipHighlight }}
                className="pointer-events-none absolute inset-x-[6cqw] top-0 h-px opacity-90"
              />

              {/* Inset dashed stitching 3cqw from all edges */}
              <svg
                aria-hidden="true"
                viewBox="0 0 100 79"
                preserveAspectRatio="none"
                fill="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <rect
                  x="3"
                  y="3"
                  width="94"
                  height="73"
                  rx="6.5"
                  ry="6.5"
                  stroke={meta.stitchColor}
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  id={`wallet-stitch-${uid}`}
                />
              </svg>

              {/* L4: Wallet Foreground Typography & Controls (z-40) */}
              <div className="relative z-40 flex h-full flex-col justify-between px-[8cqw] pt-[11cqw] pb-[10.5cqw]">
                {/* Top row: Plan Pill + White Circular Arrow Button */}
                <div className="flex items-center justify-between gap-[3cqw]">
                  <span
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.92)",
                      color: meta.pillText,
                    }}
                    className="inline-flex h-[max(40px,11.5cqw)] items-center gap-[2cqw] whitespace-nowrap rounded-full px-[4cqw] text-[max(14px,4.9cqw)] font-semibold shadow-xs"
                  >
                    <PillIcon
                      className="size-[max(16px,5cqw)] shrink-0"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                    <span>{plan.planName}</span>
                  </span>

                  <span
                    aria-hidden="true"
                    style={{ color: meta.accentHex }}
                    className="grid size-[max(44px,13cqw)] shrink-0 place-items-center rounded-full bg-white shadow-sm transition-transform duration-200 [@media(hover:hover)_and_(pointer:fine)]:group-hover/wallet:translate-x-[3px]"
                  >
                    <ArrowRight
                      className="size-6"
                      strokeWidth={2.3}
                      aria-hidden="true"
                    />
                  </span>
                </div>

                {/* Bottom row: Price + /month + 2-line Description */}
                <div className="mt-auto">
                  <div className="flex items-baseline gap-[1.8cqw]">
                    <span className="font-display text-[max(34px,13.2cqw)] font-extrabold leading-none tabular-nums tracking-tight text-[#15183A]">
                      ₹{plan.monthlyPrice.toLocaleString("en-IN")}
                    </span>
                    <span className="text-[max(14px,4.9cqw)] font-medium text-[#5B5F77]">
                      /month
                    </span>
                  </div>

                  <p className="mt-[3cqw] text-[max(13.5px,4.5cqw)] font-medium leading-[1.45] text-[#15183A]/85">
                    {meta.description}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </button>
      </motion.div>
    );
  }
);
