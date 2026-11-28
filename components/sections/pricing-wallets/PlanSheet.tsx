"use client";

import { useEffect, useRef } from "react";
import { motion, type PanInfo } from "framer-motion";
import { X } from "lucide-react";
import type { PricingPersona } from "@/data/pricing";
import { PlanDetailContent } from "./PlanDetailContent";
import {
  PRICING_WALLET_CONFIG,
  WALLET_PLAN_META,
  type WalletPlanId,
} from "./pricingWalletConfig";

interface PlanSheetProps {
  plan: PricingPersona;
  sheetId: string;
  shouldReduceMotion: boolean;
  onClose: (returnFocus?: boolean) => void;
}

export function PlanSheet({
  plan,
  sheetId,
  shouldReduceMotion,
  onClose,
}: PlanSheetProps) {
  const sheetRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const key: WalletPlanId =
    plan.id === "business" || plan.id === "complete" ? plan.id : "solo";
  const meta = WALLET_PLAN_META[key];
  const titleId = `${sheetId}-title`;

  // Body scroll lock while mobile sheet is open
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Move focus into sheet on open & trap Tab inside dialog
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose(true);
        return;
      }

      if (e.key !== "Tab" || !sheetRef.current) return;

      const focusable = Array.from(
        sheetRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(raf);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.y > 80 || info.velocity.y > 400) {
      onClose(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Dimmed backdrop */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        onClick={() => onClose(true)}
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
      />

      {/* Bottom Sheet */}
      <motion.div
        ref={sheetRef}
        id={sheetId}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        drag={shouldReduceMotion ? false : "y"}
        dragConstraints={{ top: 0, bottom: 260 }}
        dragElastic={{ top: 0, bottom: 0.35 }}
        onDragEnd={handleDragEnd}
        initial={shouldReduceMotion ? { opacity: 0 } : { y: "100%" }}
        animate={shouldReduceMotion ? { opacity: 1 } : { y: 0 }}
        exit={
          shouldReduceMotion
            ? { opacity: 0 }
            : { y: "100%", transition: { duration: 0.2, ease: "easeIn" } }
        }
        transition={
          shouldReduceMotion
            ? { duration: 0.15 }
            : PRICING_WALLET_CONFIG.popover.spring
        }
        style={{ backgroundImage: meta.popoverBorderGradient }}
        className="absolute inset-x-0 bottom-0 max-h-[90dvh] overflow-y-auto rounded-t-[28px] p-[2px] pb-0 shadow-2xl"
      >
        <div className="relative overflow-hidden rounded-t-[26px] bg-white px-5 pb-7 pt-3">
          {/* Subtle top accent glow wash */}
          <div
            aria-hidden="true"
            style={{
              background: `linear-gradient(180deg, ${meta.pillBg} 0%, rgba(255,255,255,0) 100%)`,
            }}
            className="pointer-events-none absolute inset-x-0 top-0 h-28 opacity-65"
          />

          {/* Drag handle */}
          <div
            aria-hidden="true"
            className="relative z-10 mx-auto mb-4 h-1.5 w-11 rounded-full bg-slate-300"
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
            isSheet={true}
          />
        </div>
      </motion.div>
    </div>
  );
}
