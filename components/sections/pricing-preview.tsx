"use client";

import { ReferenceWave } from "@/components/layout/reference-wave";
import { PricingWalletsSection } from "@/components/sections/pricing-wallets/PricingWalletsSection";

export function PricingPreview() {
  return (
    <div
      className="relative overflow-x-clip"
      style={{ backgroundColor: "var(--pricing-bg, #fff4ee)" }}
    >
      <PricingWalletsSection className="pb-44 sm:pb-52 lg:pb-64" />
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
