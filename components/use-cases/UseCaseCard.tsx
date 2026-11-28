"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  IndianRupee,
  GraduationCap,
  CalendarCheck,
  Bell,
  Package,
  CalendarHeart,
  type LucideIcon,
} from "lucide-react";
import type { UseCaseItem, UseCasePlaceholderIcon } from "@/data/useCases";

const PLACEHOLDER_ICONS: Record<UseCasePlaceholderIcon, LucideIcon> = {
  IndianRupee,
  GraduationCap,
  CalendarCheck,
  Bell,
  Package,
  CalendarHeart,
};

/**
 * Container-query Use Case card with pastel diagonal gradient, bottom-left
 * organic wave, left illustration/placeholder plate, stretched link on title,
 * and WCAG-compliant category tag + copy.
 */
export function UseCaseCard({
  item,
  index,
}: {
  item: UseCaseItem;
  index: number;
}) {
  const reducedMotion = Boolean(useReducedMotion());
  const Icon = PLACEHOLDER_ICONS[item.placeholderIcon];
  const { theme } = item;

  return (
    <motion.article
      layout={!reducedMotion}
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: {
          duration: reducedMotion ? 0 : 0.34,
          delay: reducedMotion ? 0 : Math.min(index, 5) * 0.06,
          ease: [0.22, 1, 0.36, 1],
        },
      }}
      exit={
        reducedMotion
          ? { opacity: 0, transition: { duration: 0 } }
          : {
              opacity: 0,
              scale: 0.96,
              transition: { duration: 0.14, delay: 0, ease: [0.4, 0, 1, 1] },
            }
      }
      className="uc-card-container group relative flex min-h-[196px] sm:min-h-[222px] items-stretch overflow-hidden rounded-[max(24px,6.3cqw)] border border-white/80 shadow-[0_14px_32px_-16px_rgba(30,35,56,0.14)] transition-transform duration-200 hover:-translate-y-1 focus-within:ring-2 focus-within:ring-[#FF5A1F] focus-within:ring-offset-2 focus-within:ring-offset-[#FFF9F5]"
      style={{
        background: `linear-gradient(135deg, ${theme.bgFrom} 0%, ${theme.bgTo} 100%)`,
      }}
    >
      {/* Bottom-left soft wave */}
      <svg
        aria-hidden="true"
        viewBox="0 0 280 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute bottom-0 left-0 h-[56%] w-[64%]"
      >
        <path
          d="M0 32 C 62 12, 118 74, 186 52 C 228 38, 258 68, 280 120 L 0 120 Z"
          fill={theme.wave}
        />
      </svg>

      {/* Left illustration zone */}
      <div className="relative z-10 flex w-[28cqw] min-[480px]:w-[31cqw] shrink-0 items-center justify-center pl-[max(12px,3.5cqw)] pr-[max(4px,1.5cqw)]">
        {item.illustrationSrc ? (
          <Image
            src={item.illustrationSrc}
            alt=""
            aria-hidden="true"
            width={160}
            height={160}
            className="w-[24cqw] h-[24cqw] object-contain transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3"
          />
        ) : (
          <div className="relative flex flex-col items-center">
            <div className="flex h-[max(72px,24cqw)] w-[max(72px,24cqw)] items-center justify-center rounded-[max(18px,7cqw)] border border-white bg-white/92 shadow-[0_14px_26px_-14px_rgba(30,35,56,0.18)] transition-transform duration-200 group-hover:scale-105 group-hover:-rotate-3">
              <Icon
                aria-hidden="true"
                className="h-[max(36px,13cqw)] w-[max(36px,13cqw)]"
                style={{ color: theme.accent }}
                strokeWidth={2}
              />
            </div>

            {/* Static soft contact ellipse (no CSS filter blur) */}
            <div
              aria-hidden="true"
              className="mt-[max(6px,1.6cqw)] h-[max(8px,2.2cqw)] w-[max(48px,18cqw)] rounded-full"
              style={{
                background: `radial-gradient(closest-side, ${theme.contactShadow} 0%, transparent 72%)`,
              }}
            />
          </div>
        )}
      </div>

      {/* Right editorial content zone */}
      <div className="relative z-10 flex flex-1 min-w-0 flex-col justify-between py-[max(18px,5.6cqw)] pr-[max(14px,4.8cqw)] pl-[max(6px,1.5cqw)]">
        <div>
          <span
            className="inline-flex items-center rounded-full px-2.5 py-1 text-[clamp(10.5px,2.5cqw,12px)] font-bold uppercase tracking-[0.06em]"
            style={{
              backgroundColor: theme.tagBg,
              color: theme.tagText,
            }}
          >
            {item.tag}
          </span>

          <h2 className="mt-[max(8px,2.5cqw)] text-[clamp(17px,5.5cqw,25px)] min-[480px]:text-[clamp(20px,5.5cqw,25px)] font-extrabold leading-[1.16] tracking-[-0.02em] text-[#1E2338]">
            <Link
              href={item.href}
              className="after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none"
            >
              {item.title}
            </Link>
          </h2>

          <p className="mt-[max(6px,1.8cqw)] line-clamp-2 text-[clamp(12.5px,3.1cqw,15px)] min-[480px]:text-[clamp(13px,3.1cqw,15px)] leading-[1.45] text-[#3A3F58]">
            {item.description}
          </p>
        </div>

        {/* Decorative action circle */}
        <div className="mt-[max(10px,3cqw)] flex justify-end">
          <span
            aria-hidden="true"
            className="inline-flex h-[max(38px,8.6cqw)] w-[max(38px,8.6cqw)] items-center justify-center rounded-full text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:scale-105"
            style={{
              backgroundColor: theme.accent,
              boxShadow: `0 10px 18px -6px ${theme.accentShadow}`,
            }}
          >
            <ArrowRight className="h-[max(16px,4cqw)] w-[max(16px,4cqw)]" strokeWidth={2.4} />
          </span>
        </div>
      </div>
    </motion.article>
  );
}
