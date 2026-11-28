"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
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

  return (
    <div className="relative">
      {/* 1. Top pill row (+ Most Popular pill for Business) */}
      <motion.div
        {...staggerProps(0)}
        className={cn(
          "flex flex-wrap items-center gap-2",
          hasCloseOffset && "pr-11"
        )}
      >
        <span
          style={{ backgroundColor: meta.pillBg, color: meta.pillText }}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide"
        >
          <PillIcon className="size-3.5" strokeWidth={2.3} aria-hidden="true" />
          <span>{meta.shortName}</span>
        </span>

        {isBusiness && plan.popularBadge && (
          <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#FF5A1F] to-[#FF7A1A] px-3 py-1 text-[11px] font-bold text-white shadow-sm shadow-[#FF5A1F]/25">
            <Crown className="size-3" strokeWidth={2.4} aria-hidden="true" />
            <span>{plan.popularBadge}</span>
          </span>
        )}
      </motion.div>

      {/* 2. Plan Title, Tagline & Compact Price */}
      <motion.div
        {...staggerProps(1)}
        className="mt-3.5 flex items-start justify-between gap-4"
      >
        <div className="min-w-0">
          <h3
            id={titleId}
            className="font-display text-xl font-extrabold tracking-tight text-[#0F172A] sm:text-2xl"
          >
            {plan.planName}
          </h3>
          <p className="mt-1 text-[13.5px] font-medium leading-snug text-[#64748B]">
            {meta.description}
          </p>
        </div>

        <div className="shrink-0 rounded-2xl border border-[#F1E4DC] bg-[#FFFBF8] px-3 py-2 text-right">
          <span className="block font-display text-xl font-extrabold tabular-nums leading-none tracking-tight text-[#0F172A] sm:text-2xl">
            ₹{plan.monthlyPrice.toLocaleString("en-IN")}
          </span>
          <span className="mt-0.5 block text-[11px] font-semibold text-[#64748B]">
            /month
          </span>
        </div>
      </motion.div>

      {/* 3. Three elevated stat cards */}
      <motion.div
        {...staggerProps(2)}
        className="mt-4 grid grid-cols-3 gap-2.5"
      >
        {stats.map((tile, i) => {
          const TileIcon = STAT_ICONS[tile.icon];
          return (
            <motion.div
              key={`${tile.topLine}-${tile.bottomLine}`}
              initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.2,
                      delay: 2 * step + i * 0.04,
                      ease: PRICING_WALLET_CONFIG.entrance.ease,
                    }
              }
              className="flex flex-col items-center justify-center rounded-2xl border border-[#F1E4DC]/90 bg-white/95 px-2 py-3 text-center shadow-[0_8px_20px_-10px_rgba(15,23,42,0.08)]"
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: meta.pillBg, color: meta.pillText }}
                className="mb-2 grid size-9 place-items-center rounded-xl"
              >
                <TileIcon className="size-4.5" strokeWidth={2.2} />
              </span>
              <span className="text-sm font-extrabold leading-tight text-[#0F172A] sm:text-[15px]">
                {tile.topLine}
              </span>
              <span className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#64748B]">
                {tile.bottomLine}
              </span>
            </motion.div>
          );
        })}
      </motion.div>

      {/* 4. Subtle trust strip + dual CTA row */}
      <motion.div {...staggerProps(3)} className="mt-4 border-t border-[#F1E4DC]/80 pt-4">
        <div className="mb-3.5 flex items-center justify-center gap-1.5 text-xs font-semibold text-[#16A34A]">
          <CheckCircle2 className="size-3.5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
          <span>20-day free trial • No credit card required</span>
        </div>

        <div
          className={cn(
            "grid gap-2.5",
            isSheet ? "grid-cols-1" : "grid-cols-1 sm:grid-cols-2"
          )}
        >
          <Link
            href={PRICING_WALLETS_ROUTES.viewDetails}
            className="group/details inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#FF5A1F] bg-white px-4 text-sm font-bold text-[#FF5A1F] transition-colors hover:bg-[#FFF1EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2"
          >
            <span>{PRICING_WALLETS_COPY.viewDetailsCta}</span>
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover/details:translate-x-[3px]"
              aria-hidden="true"
            />
          </Link>

          <Link
            href={plan.ctaHref || PRICING_WALLETS_ROUTES.startTrialFallback}
            className="group/trial inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FF5A1F] to-[#EA4D14] px-4 text-sm font-bold text-white shadow-[0_12px_26px_-8px_rgba(255,90,31,0.58)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-8px_rgba(255,90,31,0.68)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2"
          >
            <span>{PRICING_WALLETS_COPY.startTrialCta}</span>
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover/trial:translate-x-[3px]"
              aria-hidden="true"
            />
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
