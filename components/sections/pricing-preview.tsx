"use client";

import { Pricing } from "@/components/sections/pricing";
import { ReferenceWave } from "@/components/layout/reference-wave";

export function PricingPreview() {
  return (
    <div
      className="relative overflow-x-clip"
      style={{ backgroundColor: "var(--pricing-bg, #fff7ed)" }}
    >
      <Pricing id="pricing" className="pb-48 sm:pb-60 lg:pb-72" />
      <ReferenceWave
        colors={[
          "var(--wave-pricing-end-1)",
          "var(--wave-pricing-end-2)",
          "var(--wave-pricing-end-3)",
        ]}
      />
    </div>
  );
}
