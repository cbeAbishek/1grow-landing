"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { CATEGORY_META_MAP, type UseCaseItem } from "@/data/useCases";
import { UseCaseIllustration } from "./UseCaseIllustration";

/**
 * Large interactive editorial row linking to a dedicated /use-cases/[slug] detail page.
 */
export function UseCaseRow({
  item,
  index,
}: {
  item: UseCaseItem;
  index: number;
}) {
  const reducedMotion = Boolean(useReducedMotion());
  const cat = CATEGORY_META_MAP[item.category];

  return (
    <motion.article
      layout={!reducedMotion}
      initial={reducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{
        opacity: 1,
        y: 0,
        transition: {
          duration: reducedMotion ? 0 : 0.28,
          delay: reducedMotion ? 0 : Math.min(index, 9) * 0.04,
          ease: [0.22, 1, 0.36, 1],
        },
      }}
      exit={
        reducedMotion
          ? { opacity: 0, transition: { duration: 0 } }
          : { opacity: 0, y: -6, transition: { duration: 0.14 } }
      }
      className="group relative flex flex-col gap-5 rounded-[26px] border border-[#F1DFD2] bg-white/95 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6 lg:p-7 shadow-[0_12px_30px_-20px_rgba(30,35,56,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#FFB68F] hover:shadow-[0_22px_44px_-22px_rgba(255,90,31,0.24)] focus-within:ring-2 focus-within:ring-[#FF5A1F] focus-within:ring-offset-2 focus-within:ring-offset-[#FFF4EE]"
    >
      {/* Left meaningful SVG workflow illustration */}
      <div
        className="flex h-[112px] w-full shrink-0 items-center justify-center rounded-2xl border p-3 transition-transform duration-200 group-hover:scale-[1.03] sm:h-[116px] sm:w-[152px] md:w-[168px]"
        style={{
          background: cat.illustrationBg,
          borderColor: cat.pillBorder,
        }}
      >
        <div className="h-[88px] w-[120px]">
          <UseCaseIllustration id={item.id} accent={cat.accent} />
        </div>
      </div>

      {/* Editorial middle column */}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono text-[12px] font-bold tracking-wider text-[#7A665C]">
            {item.number}
          </span>

          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-bold uppercase tracking-[0.05em]"
            style={{
              backgroundColor: cat.pillBg,
              borderColor: cat.pillBorder,
              color: cat.pillText,
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: cat.accent }}
              aria-hidden="true"
            />
            {cat.label}
          </span>

          <span className="text-[12.5px] font-bold text-[#FF5A1F]">
            {item.name}
          </span>
        </div>

        <h3 className="mt-2 font-display text-[20px] font-extrabold leading-[1.2] tracking-[-0.02em] text-[#1E2338] sm:text-[23px]">
          <Link
            href={`/use-cases/${item.slug}`}
            className="after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none group-hover:text-[#FF5A1F] transition-colors"
          >
            {item.title}
          </Link>
        </h3>

        <p className="mt-1.5 max-w-[70ch] text-[14.5px] leading-[1.55] text-[#4B5068] sm:text-[15.5px]">
          {item.description}
        </p>

        <p className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1E2338]">
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-[#16A34A]"
            aria-hidden="true"
          />
          <span>{item.benefit}</span>
        </p>
      </div>

      {/* Clear navigation cue on right */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#F5E8DF] pt-3 sm:border-t-0 sm:pt-0">
        <span className="text-[13px] font-bold text-[#4B3A35] transition-colors group-hover:text-[#FF5A1F] sm:hidden md:inline">
          View workflow
        </span>

        <span
          aria-hidden="true"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#FED2B8] bg-[#FFF4EE] text-[#FF5A1F] transition-all duration-200 group-hover:translate-x-1 group-hover:border-[#FF5A1F] group-hover:bg-[#FF5A1F] group-hover:text-white sm:h-12 sm:w-12"
        >
          <ArrowRight className="h-5 w-5" strokeWidth={2.2} />
        </span>
      </div>
    </motion.article>
  );
}
