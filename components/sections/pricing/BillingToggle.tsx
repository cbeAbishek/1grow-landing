"use client";

import { billingOptions, type BillingPeriod } from "@/data/pricing";
import { cn } from "@/lib/utils";

interface BillingToggleProps {
  billingPeriod: BillingPeriod;
  onChange: (period: BillingPeriod) => void;
  className?: string;
}

export function BillingToggle({
  billingPeriod,
  onChange,
  className,
}: BillingToggleProps) {
  const isAnnual = billingPeriod === "annual";
  const annualOption = billingOptions.find((opt) => opt.id === "annual");
  const savingsBadge = annualOption?.badge ?? "Save 20%";

  const handleToggle = () => {
    onChange(isAnnual ? "monthly" : "annual");
  };

  return (
    <div className={cn("flex justify-center", className)}>
      <div className="relative inline-flex max-w-full flex-wrap items-center justify-center gap-2.5 rounded-full border border-white/70 bg-white/85 px-5 py-3 shadow-[0_14px_34px_-10px_rgba(15,23,42,0.1)] ring-1 ring-[#0F172A]/[0.06] backdrop-blur-md sm:gap-3.5 sm:px-6 sm:py-3.5">
        {/* Two small orange spark dashes decorating the pill's top-right */}
        <svg
          aria-hidden="true"
          viewBox="0 0 28 24"
          fill="none"
          className="pointer-events-none absolute -right-3 -top-3 size-6 text-[#FF5A1F]"
        >
          <path
            d="M6 16L13 6"
            stroke="currentColor"
            strokeWidth="2.75"
            strokeLinecap="round"
          />
          <path
            d="M14 19L23 14"
            stroke="currentColor"
            strokeWidth="2.75"
            strokeLinecap="round"
          />
        </svg>

        <span
          id="billing-toggle-label"
          className="text-center text-sm font-bold text-[#0F172A] sm:text-[15px]"
        >
          Save more with annual billing
        </span>

        <button
          type="button"
          role="switch"
          aria-checked={isAnnual}
          aria-labelledby="billing-toggle-label"
          onClick={handleToggle}
          className={cn(
            "relative inline-flex h-[28px] w-[52px] shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2",
            isAnnual ? "bg-[#FF5A1F]" : "bg-slate-200"
          )}
        >
          <span className="sr-only">Toggle annual billing</span>
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none inline-block size-6 rounded-full bg-white shadow-sm transition-transform duration-200 ease-out",
              isAnnual ? "translate-x-6" : "translate-x-0"
            )}
          />
        </button>

        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F172A]">
          <span>Annual</span>
          <span className="font-bold text-[#FF5A1F]">({savingsBadge})</span>
        </span>
      </div>
    </div>
  );
}
