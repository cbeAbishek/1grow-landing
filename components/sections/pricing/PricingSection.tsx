"use client";

import { useState } from "react";
import { CalendarCheck, Layers, Tag, TrendingUp } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { personaPlans, type BillingPeriod } from "@/data/pricing";
import { cn } from "@/lib/utils";
import { BillingToggle } from "./BillingToggle";
import { PricingCardStack } from "./PricingCardStack";
import { TRUST_STRIP_ITEMS, type TrustStripItem } from "./pricingConfig";

interface PricingSectionProps {
  showHeading?: boolean;
  className?: string;
  id?: string;
}

const TRUST_ICONS: Record<TrustStripItem["id"], typeof CalendarCheck> = {
  trial: CalendarCheck,
  modular: Layers,
  scale: TrendingUp,
};

function TrustStrip() {
  return (
    <Reveal className="relative z-20 mx-auto mt-10 max-w-[1100px]">
      <div className="grid grid-cols-1 divide-y divide-[#F1E4DC] rounded-3xl border border-white/70 bg-white/80 px-6 py-4 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.08)] ring-1 ring-[#0F172A]/[0.06] backdrop-blur-md md:grid-cols-3 md:divide-x md:divide-y-0">
        {TRUST_STRIP_ITEMS.map((item, idx) => {
          const Icon = TRUST_ICONS[item.id];
          return (
            <div
              key={item.id}
              className={cn(
                "flex items-center gap-4 py-3.5 md:py-1",
                idx === 0 && "md:pr-6",
                idx === 1 && "md:px-6",
                idx === 2 && "md:pl-6"
              )}
            >
              <span
                aria-hidden="true"
                className="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-[#FFF1EA] text-[#FF5A1F]"
              >
                <Icon className="size-9" strokeWidth={1.6} />
              </span>
              <div className="min-w-0">
                <p className="text-[15px] font-bold leading-snug text-[#0F172A]">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[13px] font-medium leading-snug text-[#64748B]">
                  {item.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </Reveal>
  );
}

export function PricingSection({
  showHeading = true,
  className,
  id = "pricing",
}: PricingSectionProps) {
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("monthly");

  return (
    <section
      id={id}
      aria-labelledby="pricing-heading"
      style={{
        background:
          "linear-gradient(180deg, var(--pricing-grad-top, #FFF4EE) 0%, var(--pricing-grad-bottom, #FFFFFF) 100%)",
      }}
      className={cn(
        "relative isolate scroll-mt-24 overflow-x-clip px-4 pt-16 pb-24 sm:px-6 sm:pt-24 sm:pb-28 lg:px-4 xl:px-6",
        className
      )}
    >
      {/* Decorative soft blurred blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-20 -z-10 size-[420px] rounded-full bg-[#FFD9C7]/40 blur-3xl sm:size-[520px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-10 -z-10 size-[400px] rounded-full bg-[#E4D9FF]/45 blur-3xl sm:size-[500px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-20 -z-10 size-[380px] rounded-full bg-[#E4D9FF]/45 blur-3xl sm:size-[480px]"
      />

      <div className="relative z-20 mx-auto max-w-[1440px]">
        {showHeading && (
          <Reveal className="mx-auto max-w-3xl text-center">
            {/* Pill badge */}
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF1EA] px-4 py-1.5 text-sm font-semibold text-[#FF5A1F] shadow-[0_6px_20px_-6px_rgba(255,90,31,0.28)]">
              <Tag className="size-4" strokeWidth={2.2} aria-hidden="true" />
              <span>Pricing</span>
            </div>

            {/* Section heading (semantic h2 for accessibility) */}
            <h2
              id="pricing-heading"
              style={{ fontSize: "clamp(2rem, 4vw, 3.25rem)" }}
              className="mt-5 font-display font-extrabold leading-[1.14] tracking-tight text-[#0F172A]"
            >
              A Plan That Grows With{" "}
              <span className="text-[#FF5A1F]">
                Your{" "}
                <span className="relative inline-block pb-2">
                  Business
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 210 18"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-0.5 left-0 h-3.5 w-full text-[#FF5A1F]"
                  >
                    <path
                      d="M3 10.5C32 4.2 61 13.8 92 8.2C122 2.8 156 13.5 207 6.5"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </span>
            </h2>

            {/* Subtext */}
            <p className="mx-auto mt-4 max-w-2xl text-lg font-medium leading-relaxed text-[#64748B]">
              Choose the right combination of modules for Training, Rental and
              Events.
            </p>
          </Reveal>
        )}

        <TrustStrip />

        <PricingCardStack
          plans={personaPlans}
          billingPeriod={billingPeriod}
          billingToggle={
            <BillingToggle
              billingPeriod={billingPeriod}
              onChange={setBillingPeriod}
              className="relative z-20 mt-14 sm:mt-16"
            />
          }
        />
      </div>
    </section>
  );
}
