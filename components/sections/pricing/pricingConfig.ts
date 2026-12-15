/**
 * Static visual metadata for the Pricing section cards & trust strip.
 * Plan names, prices, features, and CTA copy/routes always come from `@/data/pricing`.
 */

export type PlanVisualId = "solo" | "business" | "complete";

export interface PlanVisualMeta {
  badgeLabel: string;
  badgeVariant: "orange" | "green";
  chipVariant: "orange" | "green";
  description: string;
  priceFootnote?: string;
  restingRotateDeg: number;
  ctaVariant: "outline" | "filled";
}

export const PLAN_VISUAL_META: Record<PlanVisualId, PlanVisualMeta> = {
  solo: {
    badgeLabel: "Solo",
    badgeVariant: "orange",
    chipVariant: "orange",
    description:
      "Perfect for small businesses getting started with one core module.",
    priceFootnote: "All essentials included • No hidden fees",
    restingRotateDeg: -2,
    ctaVariant: "outline",
  },
  business: {
    badgeLabel: "Business",
    badgeVariant: "orange",
    chipVariant: "orange",
    description:
      "Ideal for growing businesses that need multiple modules and more control.",
    restingRotateDeg: 0,
    ctaVariant: "filled",
  },
  complete: {
    badgeLabel: "Scale",
    badgeVariant: "green",
    chipVariant: "green",
    description:
      "A complete solution for established businesses with advanced needs and higher limits.",
    restingRotateDeg: 2,
    ctaVariant: "outline",
  },
};

export interface TrustStripItem {
  id: "trial" | "modular" | "scale";
  title: string;
  subtitle: string;
}

export const TRUST_STRIP_ITEMS: TrustStripItem[] = [
  {
    id: "trial",
    title: "20-Day Free Trial",
    subtitle: "Explore all features, no card needed",
  },
  {
    id: "modular",
    title: "Modular & Flexible",
    subtitle: "Pick one, two or all modules",
  },
  {
    id: "scale",
    title: "Scale Anytime",
    subtitle: "Upgrade as your business grows",
  },
];
