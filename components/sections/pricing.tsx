"use client";

import { PricingSection } from "@/components/sections/pricing/PricingSection";

interface PricingProps {
  showHeading?: boolean;
  className?: string;
  id?: string;
}

export function Pricing({
  showHeading = true,
  className,
  id = "pricing",
}: PricingProps) {
  return (
    <PricingSection
      showHeading={showHeading}
      className={className}
      id={id}
    />
  );
}
