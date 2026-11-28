"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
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
import { PersonaPlayer } from "./PersonaPlayer";
import {
  computeMascotCqwBox,
  PRICING_WALLET_CONFIG,
  PRICING_WALLETS_ROUTES,
  WALLET_PLAN_META,
  type WalletPlanId,
} from "./pricingWalletConfig";

interface WalletCardProps {
  plan: PricingPersona;
  index: number;
  isInView: boolean;
  shouldReduceMotion: boolean;
  mobileOrderClass: string;
}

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

export function WalletCard({
  plan,
  index,
  isInView,
  shouldReduceMotion,
  mobileOrderClass,
}: WalletCardProps) {
  const key: WalletPlanId =
    plan.id === "business" || plan.id === "complete" ? plan.id : "solo";
  const meta = WALLET_PLAN_META[key];
  const palette = WALLET_SURFACE_PALETTE[key];
  const isBusiness = key === "business";
  const isSolo = key === "solo";

  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [isHovered, setIsHovered] = useState(false);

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

  const peekGroupAnimate = shouldReduceMotion
    ? { y: 0 }
    : isHovered
      ? { y: PRICING_WALLET_CONFIG.hover.innerCardLiftYPx }
      : {
          y: [
            -PRICING_WALLET_CONFIG.idle.bobYPx,
            PRICING_WALLET_CONFIG.idle.bobYPx,
          ],
        };

  const peekGroupTransition = shouldReduceMotion
    ? { duration: 0.15 }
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
      <Link
        href={PRICING_WALLETS_ROUTES.viewDetails}
        data-wallet-id={plan.id}
        aria-label={`${plan.planName} — ₹${plan.monthlyPrice.toLocaleString("en-IN")}/month. View pricing details.`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={cn(
          "group/wallet relative block w-full cursor-pointer pt-[52cqw] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-4",
          "[@media(hover:hover)_and_(pointer:fine)]:transition-transform [@media(hover:hover)_and_(pointer:fine)]:duration-200 [@media(hover:hover)_and_(pointer:fine)]:hover:-translate-y-1.5"
        )}
      >
        <div className="relative isolate w-full">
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

          {/* L2 + L2.5: Unified Peek Group behind L3 front body (z-20) */}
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
                      mode="rest"
                      restartToken={0}
                      reducedMotion={shouldReduceMotion}
                      sizes="(min-width: 1024px) 32vw, 78vw"
                    />
                  </div>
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
        </div>
      </Link>
    </motion.div>
  );
}
