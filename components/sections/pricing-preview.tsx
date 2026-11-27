"use client";

import { ReferenceWave } from "@/components/layout/reference-wave";
import { PricingPreviewSection } from "@/components/sections/pricing-preview/PricingPreviewSection";

export function PricingPreview() {
  return (
    <div
      className="relative overflow-x-clip"
      style={{ backgroundColor: "#FFF5EE" }}
    >
      <PricingPreviewSection className="pb-40 sm:pb-48 lg:pb-56" />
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
