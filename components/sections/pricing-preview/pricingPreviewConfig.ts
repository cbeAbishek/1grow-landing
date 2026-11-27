import type { PricingPersona } from "@/data/pricing";

export const PRICING_PREVIEW_ROUTE = "/pricing";

export const PRICING_PREVIEW_COPY = {
  badge: "Pricing",
  headlineStart: "Flexible Plans for",
  headlineAccentPrefix: "Every",
  headlineAccentWord: "Business",
  description:
    "Choose the right plan for your Training, Rental and Event business.",
  checklist: [
    "Start with a 20-day free trial",
    "Pick the modules you need",
    "Upgrade as you grow",
  ],
  primaryCta: "View Pricing Plans",
  secondaryCta: "Compare Plans",
} as const;

export interface PreviewCardVisualMeta {
  badgeLabel: string;
  badgeVariant: "orange" | "green";
  iconKey: "ticket" | "briefcase" | "trendingUp";
  fallbackFeatures: [string, string, string];
}

export const PREVIEW_CARD_META: Record<
  "solo" | "business" | "complete",
  PreviewCardVisualMeta
> = {
  solo: {
    badgeLabel: "Solo",
    badgeVariant: "orange",
    iconKey: "ticket",
    fallbackFeatures: ["1 Module", "Up to 5 staff users", "5 GB storage"],
  },
  business: {
    badgeLabel: "Business",
    badgeVariant: "orange",
    iconKey: "briefcase",
    fallbackFeatures: ["Any 2 Modules", "Up to 15 staff users", "25 GB storage"],
  },
  complete: {
    badgeLabel: "Scale",
    badgeVariant: "green",
    iconKey: "trendingUp",
    fallbackFeatures: ["All Modules", "Up to 50 staff users", "100 GB storage"],
  },
};

/**
 * Derives the 3 compact teaser lines (modules, staff users, storage) from the
 * shared `@/data/pricing` persona plan features so counts never drift.
 */
export function derivePreviewFeatures(
  plan: PricingPersona
): [string, string, string] {
  const key =
    plan.id === "business" || plan.id === "complete" ? plan.id : "solo";
  const fallback = PREVIEW_CARD_META[key].fallbackFeatures;

  const moduleFeature = plan.features.find((f) => /module/i.test(f));
  let moduleLine = fallback[0];
  if (moduleFeature) {
    if (/any one module/i.test(moduleFeature)) {
      moduleLine = "1 Module";
    } else if (/any two modules/i.test(moduleFeature)) {
      moduleLine = "Any 2 Modules";
    } else if (/all modules/i.test(moduleFeature)) {
      moduleLine = "All Modules";
    }
  }

  const staffMatch = plan.features
    .join(" ")
    .match(/(\d+)\s+staff\s+users/i);
  const staffLine = staffMatch
    ? `Up to ${staffMatch[1]} staff users`
    : fallback[1];

  const storageMatch = plan.features
    .join(" ")
    .match(/(\d+\s*GB\s+storage)/i);
  const storageLine = storageMatch ? storageMatch[1] : fallback[2];

  return [moduleLine, staffLine, storageLine];
}
