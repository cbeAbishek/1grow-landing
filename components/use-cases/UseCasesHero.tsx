"use client";

import { UseCasesHeroArt } from "./UseCasesHeroArt";

/**
 * Hero section for the Use Cases page with aligned left editorial copy and a
 * layered viaduct + glossy sign illustration anchored behind the top edge.
 */
export function UseCasesHero() {
  return (
    <section className="relative overflow-x-clip bg-transparent">
      <div className="relative mx-auto max-w-[1440px] px-6 pt-[92px] pb-6 sm:pb-8 lg:min-h-[396px] lg:pt-[104px] lg:pb-12">
        {/* Left column (~40% width on desktop) */}
        <div className="relative z-20 max-w-xl lg:max-w-[39%]">
          <span className="inline-flex items-center rounded-full bg-[#FFE3B8] px-3.5 py-1.5 text-[12px] font-bold uppercase tracking-[0.08em] text-[#B23B00]">
            Use Cases
          </span>

          <h1 className="mt-4 text-[clamp(2.125rem,3.6vw,3.35rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#1E2338]">
            <span className="block">Real Use Cases</span>
            <span className="block">
              for Every{" "}
              <span className="relative inline-block text-[#FF5A1F]">
                Operation
                <svg
                  aria-hidden="true"
                  viewBox="0 0 220 18"
                  fill="none"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute left-0 -bottom-2 h-[12px] w-full"
                >
                  <path
                    d="M3 10.5C34 4.2 66 14 100 8.2C134 2.6 170 13.5 217 6.5"
                    stroke="#FF5A1F"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </span>
          </h1>

          <p className="mt-5 max-w-[430px] text-[16px] leading-[1.6] text-[#4B5068] sm:text-[17px]">
            See how training academies, rental businesses, and event organizers
            automate daily operations without juggling spreadsheets.
          </p>
        </div>

        {/* Tablet & Mobile hero illustration (placed below text < 1024px) */}
        <div className="mt-6 w-full aspect-[1.25/1] sm:aspect-[3/1] lg:hidden">
          <UseCasesHeroArt />
        </div>
      </div>

      {/* Desktop hero illustration bleeding smoothly to the right edge below the floating navbar */}
      <div className="hidden lg:block pointer-events-none absolute right-0 top-[62px] xl:top-[52px] w-[min(65vw,1140px)] aspect-[3.35/1]">
        <UseCasesHeroArt />
      </div>
    </section>
  );
}
