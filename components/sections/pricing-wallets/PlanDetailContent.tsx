"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  Crown,
  Database,
  Layers,
  TrendingUp,
  User,
  Users,
} from "lucide-react";
import type { PricingPersona } from "@/data/pricing";
import { cn } from "@/lib/utils";
import {
  PRICING_WALLETS_COPY,
  PRICING_WALLETS_ROUTES,
  PRICING_WALLET_CONFIG,
  WALLET_PLAN_META,
  deriveWalletStats,
  type WalletPlanId,
} from "./pricingWalletConfig";

interface PlanDetailContentProps {
  plan: PricingPersona;
  titleId: string;
  shouldReduceMotion: boolean;
  isSheet?: boolean;
  hasCloseOffset?: boolean;
}

const STAT_ICONS = {
  layers: Layers,
  users: Users,
  database: Database,
} as const;

export function PlanDetailContent({
  plan,
  titleId,
  shouldReduceMotion,
  isSheet = false,
  hasCloseOffset = true,
}: PlanDetailContentProps) {
  const key: WalletPlanId =
    plan.id === "business" || plan.id === "complete" ? plan.id : "solo";
  const meta = WALLET_PLAN_META[key];
  const isBusiness = key === "business";
  const stats = deriveWalletStats(plan);
  const step = PRICING_WALLET_CONFIG.popover.staggerStepSec;
  const showPrice = PRICING_WALLET_CONFIG.showPriceInPopup;

  const PillIcon = isBusiness ? Building2 : key === "complete" ? TrendingUp : User;

  const staggerProps = (idx: number) =>
    shouldReduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 8 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.22,
            delay: idx * step,
            ease: PRICING_WALLET_CONFIG.entrance.ease,
          },
        };

  let stepIdx = 0;

  return (
    <div>
      {/* 1. Pill row (+ Most Popular badge for Business only) */}
      <motion.div
        {...staggerProps(stepIdx++)}
        className={cn(
          "flex flex-wrap items-center justify-between gap-2",
          hasCloseOffset && "pr-11"
        )}
      >
        <span
          style={{ backgroundColor: meta.pillBg, color: meta.pillText }}
          className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold"
        >
          <PillIcon className="size-3.5" strokeWidth={2.2} aria-hidden="true" />
          <span>{plan.planName}</span>
        </span>

        {isBusiness && plan.popularBadge && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100/85 px-3 py-1 text-xs font-semibold text-[#FF5A1F]">
            <Crown className="size-3.5" strokeWidth={2.3} aria-hidden="true" />
            <span>{plan.popularBadge}</span>
          </span>
        )}
      </motion.div>

      <h3 id={titleId} className="sr-only">
        {plan.planName} details
      </h3>

      {showPrice && (
        <motion.div
          {...staggerProps(stepIdx++)}
          className="mt-4 flex items-baseline gap-1.5"
        >
          <span className="font-display text-3xl font-extrabold tabular-nums tracking-tight text-[#0F172A] sm:text-4xl">
            ₹{plan.monthlyPrice.toLocaleString("en-IN")}
          </span>
          <span className="text-sm font-medium text-[#64748B]">/month</span>
        </motion.div>
      )}

      {/* 2. Three compact stat tiles */}
      <motion.div
        {...staggerProps(stepIdx++)}
        style={{ backgroundColor: meta.tileBg }}
        className="mt-5 grid grid-cols-3 divide-x divide-[#F1E4DC] rounded-2xl py-4"
      >
        {stats.map((tile, i) => {
          const TileIcon = STAT_ICONS[tile.icon];
          return (
            <motion.div
              key={`${tile.topLine}-${tile.bottomLine}`}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.2,
                      delay: step + i * 0.04,
                      ease: PRICING_WALLET_CONFIG.entrance.ease,
                    }
              }
              className="flex flex-col items-center justify-center px-2 text-center"
            >
              <TileIcon
                className="mb-1.5 size-5 text-[#FF5A1F]"
                strokeWidth={2}
                aria-hidden="true"
              />
              <span className="text-sm font-bold leading-tight text-[#0F172A] sm:text-[15px]">
                {tile.topLine}
              </span>
              <span className="mt-0.5 text-xs font-medium text-[#64748B]">
                {tile.bottomLine}
              </span>
            </motion.div>
          );
        })}
      </motion.div>

      {/* 3. Action buttons */}
      <motion.div
        {...staggerProps(stepIdx)}
        className={cn(
          "mt-5 grid gap-3",
          isSheet ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
        )}
      >
        <Link
          href={PRICING_WALLETS_ROUTES.viewDetails}
          className="group/details inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#FF5A1F] bg-white px-4 text-sm font-bold text-[#FF5A1F] transition-colors hover:bg-[#FFF1EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 sm:h-13"
        >
          <span>{PRICING_WALLETS_COPY.viewDetailsCta}</span>
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover/details:translate-x-[3px]"
            aria-hidden="true"
          />
        </Link>

        <Link
          href={plan.ctaHref || PRICING_WALLETS_ROUTES.startTrialFallback}
          className="group/trial inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#FF5A1F] px-4 text-sm font-bold text-white shadow-[0_14px_30px_-10px_rgba(255,90,31,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#EA4D14] hover:shadow-[0_18px_36px_-10px_rgba(255,90,31,0.68)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 sm:h-13"
        >
          <span>{PRICING_WALLETS_COPY.startTrialCta}</span>
          <ArrowRight
            className="size-4 transition-transform duration-200 group-hover/trial:translate-x-[3px]"
            aria-hidden="true"
          />
        </Link>
      </motion.div>
    </div>
  );
}
