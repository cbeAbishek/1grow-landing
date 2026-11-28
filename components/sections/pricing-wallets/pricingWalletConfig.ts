import type { PricingPersona } from "@/data/pricing";
import mascotsManifest from "@/public/assert/mascots.manifest.json";
import type { MascotManifestEntry } from "./PersonaPlayer";

export const PRICING_WALLETS_ROUTES = {
  comparePlans: "/pricing",
  viewDetails: "/pricing",
  startTrialFallback: "/wishlist",
} as const;

export type WalletPlanId = "solo" | "business" | "complete";

export interface MascotLayoutSpec {
  /** Horizontal center of the visible mascot bbox in cqw (0..100 of wallet width) */
  centerXCqw: number;
  /** Target visible height above the wallet lip in cqw (hit first) */
  visibleHeightAboveLipCqw: number;
  /** Target visible bbox depth extending below the wallet lip in cqw (hidden behind body z-30) */
  extendBelowLipCqw: number;
  /** Target visible width hint in cqw (derived width follows bbox aspect ratio from height) */
  targetVisibleWidthCqw: number;
}

export const mascotLayout: Record<WalletPlanId, MascotLayoutSpec> = {
  solo: {
    centerXCqw: 39,
    visibleHeightAboveLipCqw: 44,
    extendBelowLipCqw: 4.5,
    targetVisibleWidthCqw: 55,
  },
  business: {
    centerXCqw: 46,
    visibleHeightAboveLipCqw: 52,
    extendBelowLipCqw: 21,
    targetVisibleWidthCqw: 57,
  },
  complete: {
    centerXCqw: 56,
    visibleHeightAboveLipCqw: 45,
    extendBelowLipCqw: 19,
    targetVisibleWidthCqw: 54,
  },
};

export interface ComputedMascotBox {
  imgLeftCqw: number;
  imgTopCqw: number;
  imgWidthCqw: number;
  imgHeightCqw: number;
  visibleWidthCqw: number;
  visibleHeightAboveLipCqw: number;
  centerXCqw: number;
}

/**
 * Computes image CSS cqw coordinates strictly from the manifest's visible
 * bounding box (alpha > 8) and the `mascotLayout` target specification.
 */
export function computeMascotCqwBox(
  manifest: MascotManifestEntry,
  layout: MascotLayoutSpec
): ComputedMascotBox {
  const totalVisibleHeightCqw =
    layout.visibleHeightAboveLipCqw + layout.extendBelowLipCqw;
  const pxScaleCqw = totalVisibleHeightCqw / manifest.bbox.h;

  const imgWidthCqw = manifest.width * pxScaleCqw;
  const imgHeightCqw = manifest.height * pxScaleCqw;
  const visibleWidthCqw = manifest.bbox.w * pxScaleCqw;

  const bboxCenterXRatio =
    (manifest.bbox.x + manifest.bbox.w / 2) / manifest.width;
  const bboxTopRatio = manifest.bbox.y / manifest.height;

  const imgLeftCqw = layout.centerXCqw - bboxCenterXRatio * imgWidthCqw;
  const imgTopCqw =
    -layout.visibleHeightAboveLipCqw - bboxTopRatio * imgHeightCqw;

  return {
    imgLeftCqw: Number(imgLeftCqw.toFixed(2)),
    imgTopCqw: Number(imgTopCqw.toFixed(2)),
    imgWidthCqw: Number(imgWidthCqw.toFixed(2)),
    imgHeightCqw: Number(imgHeightCqw.toFixed(2)),
    visibleWidthCqw: Number(visibleWidthCqw.toFixed(2)),
    visibleHeightAboveLipCqw: layout.visibleHeightAboveLipCqw,
    centerXCqw: layout.centerXCqw,
  };
}

export const PRICING_WALLET_CONFIG = {
  autoOpenBusinessOnView: false,
  showPriceInPopup: false,
  afterOnce: "hold" as "hold" | "rest",
  breakpoints: {
    md: 768,
    lg: 1024,
    xl: 1280,
  },
  entrance: {
    textStaggerSec: 0.08,
    walletStaggerSec: 0.12,
    underlineDurationSec: 0.8,
    underlineDelaySec: 0.28,
    ease: [0.22, 1, 0.36, 1] as const,
    viewportAmount: 0.25,
  },
  idle: {
    bobYPx: 3,
    durationSec: 4,
  },
  hover: {
    walletLiftYPx: -6,
    innerCardLiftYPx: -12,
    arrowNudgeXPx: 3,
  },
  jump: {
    anticipationMs: 100,
    popoverOpenDelayMs: 260,
    squashScaleX: 1.01,
    squashScaleY: 0.97,
    impactSquashScaleX: 1.01,
    impactSquashScaleY: 0.985,
    jumpPeak: -56,
    openRest: -16,
    peakScale: 1.04,
    spring: {
      type: "spring" as const,
      stiffness: 260,
      damping: 16,
      mass: 0.8,
    },
    dropSpring: {
      type: "spring" as const,
      stiffness: 280,
      damping: 18,
      mass: 0.8,
    },
    personaHopY: -8,
    personaHopSpring: {
      type: "spring" as const,
      stiffness: 340,
      damping: 18,
    },
    sparkDurationMs: 400,
  },
  popover: {
    maxWidthPx: 472,
    mdMaxWidthPx: 452,
    edgePaddingPx: 16,
    gapAboveWalletPx: 56,
    spring: {
      type: "spring" as const,
      stiffness: 300,
      damping: 24,
    },
    exitDurationSec: 0.14,
    staggerStepSec: 0.045,
  },
  connector: {
    clampInsetPx: 40,
    endGapAboveCardPx: 12,
    stagePaddingPx: 8,
    stepPx: 36,
    amplitudePx: 10,
    minTeeth: 3,
    dashArray: "0.1 8",
    strokeWidth: 2.5,
    strokeOpacity: 0.85,
    nodeRadiusPx: 5,
    nodeStrokePx: 2,
    vertexDotRadiusPx: 2.5,
    showVertexDots: false,
    drawDelayAfterOpenMs: 250,
    drawDurationMs: 450,
    fadeOutDurationMs: 140,
  },
  walletGeometry: {
    innerCardVisibleAboveLipCqw: 33,
    bodyHeightCqw: 79,
    businessScale: 1.03,
  },
} as const;

export interface WalletStatTile {
  icon: "layers" | "users" | "database";
  topLine: string;
  bottomLine: string;
}

export interface WalletThemeMeta {
  id: WalletPlanId;
  shortName: string;
  accentHex: string;
  pillBg: string;
  pillText: string;
  walletGradient: string;
  rimGradient: string;
  stitchColor: string;
  innerCardBg: string;
  iconCenterXPct: number;
  iconCenterYCqw: number;
  popoverBorderGradient: string;
  popoverGlow: string;
  tileBg: string;
  description: string;
  mascot: MascotManifestEntry;
  mascotLayout: MascotLayoutSpec;
  fallbackStats: [WalletStatTile, WalletStatTile, WalletStatTile];
}

export const WALLET_PLAN_META: Record<WalletPlanId, WalletThemeMeta> = {
  solo: {
    id: "solo",
    shortName: "Solo",
    accentHex: "#6D5BFF",
    pillBg: "#F0EBFF",
    pillText: "#6D5BFF",
    walletGradient: "linear-gradient(180deg, #EEE8FF 0%, #D9CCFF 100%)",
    rimGradient: "linear-gradient(180deg, #C9B7FD 0%, #E4DAFF 100%)",
    stitchColor: "rgba(109, 91, 255, 0.45)",
    innerCardBg:
      "linear-gradient(180deg, rgba(241, 236, 255, 0.85) 0%, rgba(227, 217, 255, 0.85) 100%)",
    iconCenterXPct: 82,
    iconCenterYCqw: 18,
    popoverBorderGradient: "linear-gradient(135deg, #6D5BFF 0%, #EC4899 100%)",
    popoverGlow: "0 28px 70px -20px rgba(109, 91, 255, 0.35)",
    tileBg: "#F7F4FF",
    description:
      "Perfect for small businesses getting started with one core module.",
    mascot: mascotsManifest.solo,
    mascotLayout: mascotLayout.solo,
    fallbackStats: [
      { icon: "layers", topLine: "1", bottomLine: "Module" },
      { icon: "users", topLine: "Up to 5", bottomLine: "Staff" },
      { icon: "database", topLine: "5 GB", bottomLine: "Storage" },
    ],
  },
  business: {
    id: "business",
    shortName: "Business",
    accentHex: "#FF5A1F",
    pillBg: "#FFF1EA",
    pillText: "#FF5A1F",
    walletGradient: "linear-gradient(180deg, #FFEBDD 0%, #FFD3B6 100%)",
    rimGradient: "linear-gradient(180deg, #F8AA7C 0%, #FFD7BC 100%)",
    stitchColor: "rgba(255, 90, 31, 0.45)",
    innerCardBg:
      "linear-gradient(180deg, rgba(255, 233, 218, 0.85) 0%, rgba(255, 215, 188, 0.85) 100%)",
    iconCenterXPct: 82,
    iconCenterYCqw: 20,
    popoverBorderGradient: "linear-gradient(135deg, #FF5A1F 0%, #FF4D8D 100%)",
    popoverGlow: "0 30px 80px -20px rgba(255, 90, 31, 0.4)",
    tileBg: "#FFF7F2",
    description:
      "Ideal for growing businesses that need multiple modules and more control.",
    mascot: mascotsManifest.business,
    mascotLayout: mascotLayout.business,
    fallbackStats: [
      { icon: "layers", topLine: "Any 2", bottomLine: "Modules" },
      { icon: "users", topLine: "Up to 15", bottomLine: "Staff" },
      { icon: "database", topLine: "25 GB", bottomLine: "Storage" },
    ],
  },
  complete: {
    id: "complete",
    shortName: "Scale",
    accentHex: "#16A34A",
    pillBg: "#E8F8EE",
    pillText: "#16A34A",
    walletGradient: "linear-gradient(180deg, #E8FAEF 0%, #C6F0D5 100%)",
    rimGradient: "linear-gradient(180deg, #98DCB3 0%, #CDEFD9 100%)",
    stitchColor: "rgba(22, 163, 74, 0.45)",
    innerCardBg:
      "linear-gradient(180deg, rgba(230, 249, 237, 0.85) 0%, rgba(205, 239, 217, 0.85) 100%)",
    iconCenterXPct: 18,
    iconCenterYCqw: 18,
    popoverBorderGradient: "linear-gradient(135deg, #16A34A 0%, #14B8A6 100%)",
    popoverGlow: "0 28px 70px -20px rgba(22, 163, 74, 0.3)",
    tileBg: "#F2FCF5",
    description:
      "A complete solution for established businesses with advanced needs.",
    mascot: mascotsManifest.complete,
    mascotLayout: mascotLayout.complete,
    fallbackStats: [
      { icon: "layers", topLine: "All", bottomLine: "Modules" },
      { icon: "users", topLine: "Up to 50", bottomLine: "Staff" },
      { icon: "database", topLine: "100 GB", bottomLine: "Storage" },
    ],
  },
};

export const PRICING_WALLETS_COPY = {
  badge: "Pricing",
  headlineLine1: "Flexible Plans for",
  headlineAccentPrefix: "Every",
  headlineAccentWord: "Business",
  description:
    "Choose the right plan for your Training, Rental and Event business.",
  comparePlansCta: "Compare Plans",
  viewDetailsCta: "View Details",
  startTrialCta: "Start Free Trial",
} as const;

/**
 * Derives the 3 stat tiles directly from `@/data/pricing` features so module
 * counts, staff limits, and storage stay synced with the pricing page.
 */
export function deriveWalletStats(
  plan: PricingPersona
): [WalletStatTile, WalletStatTile, WalletStatTile] {
  const key: WalletPlanId =
    plan.id === "business" || plan.id === "complete" ? plan.id : "solo";
  const fallback = WALLET_PLAN_META[key].fallbackStats;
  const joined = plan.features.join(" ");

  let moduleTile = fallback[0];
  const modLine = plan.features.find((f) => /module/i.test(f));
  if (modLine) {
    if (/any one module/i.test(modLine)) {
      moduleTile = { icon: "layers", topLine: "1", bottomLine: "Module" };
    } else if (/any two modules/i.test(modLine)) {
      moduleTile = { icon: "layers", topLine: "Any 2", bottomLine: "Modules" };
    } else if (/all modules/i.test(modLine)) {
      moduleTile = { icon: "layers", topLine: "All", bottomLine: "Modules" };
    }
  }

  const staffMatch = joined.match(/(\d+)\s+staff\s+users/i);
  const staffTile: WalletStatTile = staffMatch
    ? { icon: "users", topLine: `Up to ${staffMatch[1]}`, bottomLine: "Staff" }
    : fallback[1];

  const storageMatch = joined.match(/(\d+\s*GB)\s+storage/i);
  const storageTile: WalletStatTile = storageMatch
    ? { icon: "database", topLine: storageMatch[1], bottomLine: "Storage" }
    : fallback[2];

  return [moduleTile, staffTile, storageTile];
}
