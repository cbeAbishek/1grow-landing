"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import type { PricingPersona } from "@/data/pricing";
import type { ConnectorAnchorMetrics } from "./PlanConnector";
import { PlanDetailContent } from "./PlanDetailContent";
import {
  PRICING_WALLET_CONFIG,
  WALLET_PLAN_META,
  type WalletPlanId,
} from "./pricingWalletConfig";

interface PlanPopoverProps {
  plan: PricingPersona;
  popoverId: string;
  stageRef: RefObject<HTMLDivElement | null>;
  textColRef: RefObject<HTMLDivElement | null>;
  walletEl: HTMLButtonElement | null;
  openedByUser: boolean;
  shouldReduceMotion: boolean;
  onAnchorMetrics?: (
    planId: string,
    metrics: ConnectorAnchorMetrics | null
  ) => void;
  onClose: (returnFocus?: boolean) => void;
}

interface AnchorMetrics {
  left: number;
  top: number;
  width: number;
  originXPercent: number;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function PlanPopover({
  plan,
  popoverId,
  stageRef,
  textColRef,
  walletEl,
  openedByUser,
  shouldReduceMotion,
  onAnchorMetrics,
  onClose,
}: PlanPopoverProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [metrics, setMetrics] = useState<AnchorMetrics | null>(null);
  const onAnchorMetricsRef = useRef(onAnchorMetrics);
  onAnchorMetricsRef.current = onAnchorMetrics;

  const key: WalletPlanId =
    plan.id === "business" || plan.id === "complete" ? plan.id : "solo";
  const meta = WALLET_PLAN_META[key];
  const isBusiness = key === "business";

  // Re-anchor dynamically on open, resize, font/layout shifts, or orientation change
  useIsomorphicLayoutEffect(() => {
    const compute = () => {
      const stageEl = stageRef.current;
      const dialogEl = dialogRef.current;
      const targetWalletEl =
        walletEl ??
        (stageEl?.querySelector(
          `[data-wallet-id="${plan.id}"]`
        ) as HTMLButtonElement | null);
      if (!stageEl || !targetWalletEl) return;

      const stageRect = stageEl.getBoundingClientRect();
      const stageW = stageEl.offsetWidth;
      const stageH = stageEl.offsetHeight;
      if (stageW === 0) return;

      const vw = window.innerWidth;
      const isLg = vw >= PRICING_WALLET_CONFIG.breakpoints.lg;
      const edgePad: number = PRICING_WALLET_CONFIG.popover.edgePaddingPx;
      const maxPopW = isLg
        ? PRICING_WALLET_CONFIG.popover.maxWidthPx
        : PRICING_WALLET_CONFIG.popover.mdMaxWidthPx;
      const width = Math.min(maxPopW, stageW - edgePad * 2);

      // Measure wallet body ([data-wallet-body]) so walletRect.top is the lip and width is rendered W
      const walletBodyEl =
        (targetWalletEl.querySelector("[data-wallet-body]") as HTMLElement | null) ??
        (targetWalletEl.firstElementChild as HTMLElement | null);
      const walletRect = (walletBodyEl ?? targetWalletEl).getBoundingClientRect();

      const walletCenterX =
        walletRect.left - stageRect.left + walletRect.width / 2;
      const walletMouthTop = walletRect.top - stageRect.top;

      const highestPeekAboveLipCqw = Math.max(
        PRICING_WALLET_CONFIG.walletGeometry.innerCardVisibleAboveLipCqw,
        meta.mascotLayout.visibleHeightAboveLipCqw
      );
      const peekH = (highestPeekAboveLipCqw / 100) * walletRect.width;
      const scaleMult = isBusiness
        ? PRICING_WALLET_CONFIG.walletGeometry.businessScale
        : 1;
      const restOutOffset =
        Math.abs(PRICING_WALLET_CONFIG.jump.openRest) * scaleMult;
      const innerCardOpenTopY = walletMouthTop - peekH - restOutOffset;

      let textBox: ConnectorAnchorMetrics["textBox"] = null;
      let minLeft: number = edgePad;
      if (textColRef.current) {
        const textRect = textColRef.current.getBoundingClientRect();
        textBox = {
          left: textRect.left - stageRect.left,
          top: textRect.top - stageRect.top,
          right: textRect.right - stageRect.left,
          bottom: textRect.bottom - stageRect.top,
        };
        if (isLg) {
          minLeft = Math.max(edgePad, textBox.right + 16);
        }
      }

      const maxLeft = Math.max(minLeft, stageW - width - edgePad);
      const left = Math.min(
        Math.max(walletCenterX - width / 2, minLeft),
        maxLeft
      );

      const dialogH = dialogEl?.offsetHeight || 310;
      const desiredBottom =
        innerCardOpenTopY - PRICING_WALLET_CONFIG.popover.gapAboveWalletPx;
      const top = Math.max(12, desiredBottom - dialogH);
      const bottom = top + dialogH;

      const clampedAnchorX = Math.min(
        Math.max(walletCenterX, left + PRICING_WALLET_CONFIG.connector.clampInsetPx),
        left + width - PRICING_WALLET_CONFIG.connector.clampInsetPx
      );
      const originXPercent = ((clampedAnchorX - left) / width) * 100;

      setMetrics({
        left,
        top,
        width,
        originXPercent,
      });

      onAnchorMetricsRef.current?.(plan.id, {
        stageW,
        stageH,
        popupRect: {
          left,
          top,
          right: left + width,
          bottom,
        },
        walletCenterX,
        innerCardOpenTopY,
        textBox,
      });
    };

    compute();

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => compute())
        : undefined;

    if (stageRef.current) observer?.observe(stageRef.current);
    if (dialogRef.current) observer?.observe(dialogRef.current);
    if (textColRef.current) observer?.observe(textColRef.current);
    const targetEl =
      walletEl ??
      (stageRef.current?.querySelector(
        `[data-wallet-id="${plan.id}"]`
      ) as HTMLElement | null);
    if (targetEl) observer?.observe(targetEl);

    window.addEventListener("resize", compute);
    window.addEventListener("orientationchange", compute);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", compute);
      window.removeEventListener("orientationchange", compute);
      onAnchorMetricsRef.current?.(plan.id, null);
    };
  }, [plan.id, isBusiness, stageRef, textColRef, walletEl]);

  useEffect(() => {
    if (!openedByUser) return;
    const raf = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [openedByUser, plan.id]);

  // Esc and outside click dismissal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose(true);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (dialogRef.current?.contains(target)) return;
      if (
        target instanceof Element &&
        target.closest("button[aria-haspopup='dialog']")
      ) {
        return;
      }
      onClose(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [onClose]);

  const titleId = `${popoverId}-title`;
  const openDelaySec = shouldReduceMotion
    ? 0
    : PRICING_WALLET_CONFIG.jump.popoverOpenDelayMs / 1000;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: {
          duration: PRICING_WALLET_CONFIG.popover.exitDurationSec,
          ease: "easeIn",
        },
      }}
      className="pointer-events-none absolute inset-0 z-50 hidden lg:block"
    >
      {/* Non-modal anchored Popover */}
      <motion.div
        ref={dialogRef}
        id={popoverId}
        role="dialog"
        aria-labelledby={titleId}
        tabIndex={-1}
        initial={
          shouldReduceMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.86, y: 14 }
        }
        animate={
          shouldReduceMotion
            ? { opacity: 1 }
            : { opacity: 1, scale: 1, y: 0 }
        }
        exit={
          shouldReduceMotion
            ? { opacity: 0 }
            : {
                opacity: 0,
                scale: 0.94,
                transition: {
                  duration: PRICING_WALLET_CONFIG.popover.exitDurationSec,
                  ease: "easeIn",
                },
              }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0.12 }
            : { ...PRICING_WALLET_CONFIG.popover.spring, delay: openDelaySec }
        }
        style={{
          position: "absolute",
          left: metrics ? metrics.left : "auto",
          right: metrics ? undefined : 16,
          top: metrics ? metrics.top : 16,
          width: metrics ? metrics.width : "min(472px, calc(100% - 16px))",
          transformOrigin: metrics
            ? `${metrics.originXPercent.toFixed(1)}% 100%`
            : "50% 100%",
          boxShadow: `${meta.popoverGlow}, 0 18px 40px -12px rgba(15, 23, 42, 0.12)`,
          backgroundImage: meta.popoverBorderGradient,
        }}
        className="pointer-events-auto z-20 rounded-[28px] p-[2px] focus:outline-none"
      >
        <div className="relative overflow-hidden rounded-[26px] bg-white/95 p-5 backdrop-blur-md sm:p-6">
          {/* Subtle top accent glow wash */}
          <div
            aria-hidden="true"
            style={{
              background: `linear-gradient(180deg, ${meta.pillBg} 0%, rgba(255,255,255,0) 100%)`,
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-28 opacity-65"
          />

          <button
            ref={closeBtnRef}
            type="button"
            aria-label="Close plan details"
            onClick={() => onClose(true)}
            className="absolute right-4 top-4 z-10 grid size-9 cursor-pointer place-items-center rounded-full border border-slate-200/70 bg-white/90 text-[#64748B] shadow-xs transition-colors hover:bg-[#FFF1EA] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2"
          >
            <X className="size-4.5" strokeWidth={2.2} aria-hidden="true" />
          </button>

          <PlanDetailContent
            plan={plan}
            titleId={titleId}
            shouldReduceMotion={shouldReduceMotion}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
