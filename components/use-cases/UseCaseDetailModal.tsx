"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, Sparkles, X } from "lucide-react";
import type {
  UseCaseCategory,
  UseCaseCategoryItem,
} from "@/data/useCases";
import { USE_CASE_ITEM_ICONS } from "./useCaseIcons";

interface UseCaseDetailModalProps {
  item: UseCaseCategoryItem | null;
  category: UseCaseCategory;
  onClose: () => void;
}

/**
 * Accessible, mobile-friendly detail popup shown when clicking a use-case card.
 * Displays operational overview, key capabilities, expected outcome, and CTAs.
 */
export function UseCaseDetailModal({
  item,
  category,
  onClose,
}: UseCaseDetailModalProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!item) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [item, onClose]);

  const ItemIcon = item ? USE_CASE_ITEM_ICONS[item.icon] : null;
  const { theme } = category;

  return (
    <AnimatePresence>
      {item && ItemIcon && (
        <div
          className="fixed inset-0 z-80 flex items-end justify-center sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="uc-modal-title"
          aria-describedby="uc-modal-desc"
          data-uc-modal={item.id}
        >
          {/* Backdrop */}
          <motion.div
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-[#15183A]/45 backdrop-blur-[4px]"
          />

          {/* Modal panel */}
          <motion.div
            initial={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 20, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.97 }
            }
            transition={{
              duration: reducedMotion ? 0 : 0.24,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="relative z-10 flex max-h-[90dvh] w-full max-w-[580px] flex-col overflow-hidden rounded-t-[28px] border border-white bg-white shadow-[0_32px_72px_-20px_rgba(21,24,58,0.35)] sm:rounded-[32px]"
          >
            {/* Tinted header */}
            <div
              className="relative shrink-0 border-b border-[#F3E6DE] px-5 pt-5 pb-4 sm:px-7 sm:pt-6 sm:pb-5"
              style={{
                background: `linear-gradient(135deg, ${theme.panelBgFrom} 0%, ${theme.panelBgTo} 100%)`,
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                  <span
                    aria-hidden="true"
                    className="flex h-13 w-13 shrink-0 items-center justify-center rounded-[16px] border border-white/80 shadow-xs sm:h-14 sm:w-14"
                    style={{ backgroundColor: item.plate }}
                  >
                    <ItemIcon
                      className="h-7 w-7"
                      style={{ color: item.iconColor ?? item.accent }}
                      strokeWidth={1.8}
                    />
                  </span>

                  <div className="min-w-0">
                    <span
                      className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.04em]"
                      style={{
                        backgroundColor: theme.tagBg,
                        color: theme.tagText,
                      }}
                    >
                      {category.panel.tag}
                    </span>

                    <h2
                      id="uc-modal-title"
                      className="mt-1.5 font-display text-[20px] font-extrabold leading-tight tracking-[-0.02em] text-[#15183A] sm:text-[24px]"
                    >
                      {item.title}
                    </h2>
                  </div>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close use case details"
                  className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#EADFD8] bg-white/90 text-[#15183A] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--uc-accent)] focus-visible:ring-offset-2"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <p
                id="uc-modal-desc"
                className="mt-3 text-[14.5px] font-medium leading-[1.45] text-[#3A3F58] sm:text-[15.5px]"
              >
                {item.description}
              </p>
            </div>

            {/* Scrollable body */}
            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
              <div>
                <h3 className="text-[12px] font-extrabold uppercase tracking-[0.06em] text-[#7A665C]">
                  How 1Grow Helps
                </h3>
                <p className="mt-1.5 text-[14.5px] font-medium leading-[1.55] text-[#3A3F58] sm:text-[15px]">
                  {item.details.overview}
                </p>
              </div>

              <div className="mt-5">
                <h3 className="text-[12px] font-extrabold uppercase tracking-[0.06em] text-[#7A665C]">
                  Key Capabilities
                </h3>
                <ul className="mt-2.5 flex flex-col gap-2.5">
                  {item.details.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2.5 text-[14px] font-medium leading-[1.45] text-[#15183A] sm:text-[14.5px]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4.5 w-4.5 shrink-0"
                        style={{ color: item.accent }}
                        aria-hidden="true"
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Outcome callout */}
              <div
                className="mt-5 flex items-start gap-2.5 rounded-[18px] border px-4 py-3"
                style={{
                  backgroundColor: theme.panelBgFrom,
                  borderColor: theme.tagBg,
                }}
              >
                <Sparkles
                  className="mt-0.5 h-4.5 w-4.5 shrink-0"
                  style={{ color: theme.accent }}
                  aria-hidden="true"
                />
                <p
                  className="text-[13.5px] font-bold leading-[1.45] sm:text-[14px]"
                  style={{ color: theme.tagText }}
                >
                  {item.details.outcome}
                </p>
              </div>
            </div>

            {/* Footer actions */}
            <div className="flex shrink-0 flex-col gap-2.5 border-t border-[#F3E6DE] bg-[#FFFAF7] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <Link
                href="/wishlist"
                onClick={onClose}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-extrabold text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--uc-accent)] focus-visible:ring-offset-2"
                style={{ backgroundColor: theme.accent }}
              >
                <span>Join Wishlist</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href={item.details.featureHref ?? "/demo"}
                onClick={onClose}
                className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full border-[1.5px] px-5 text-[15px] font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--uc-accent)] focus-visible:ring-offset-2"
                style={{
                  borderColor: theme.viewAllBorder,
                  backgroundColor: theme.viewAllFill,
                  color: theme.viewAllText,
                }}
              >
                <span>
                  {item.details.featureHref ? "Explore Feature" : "Book a Demo"}
                </span>
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
