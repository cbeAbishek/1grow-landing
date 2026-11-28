import type { PricingPersona } from "@/data/pricing";
import soloManifest from "@/public/personas/solo/manifest.json";
import businessManifest from "@/public/personas/business/manifest.json";
import completeManifest from "@/public/personas/complete/manifest.json";
import type { PersonaManifest } from "./PersonaPlayer";

export const PRICING_WALLETS_ROUTES = {
  comparePlans: "/pricing",
  viewDetails: "/pricing",
  startTrialFallback: "/wishlist",
} as const;

export type WalletPlanId = "solo" | "business" | "complete";

export const PRICING_WALLET_CONFIG = {
  autoOpenBusinessOnView: false,
  showPriceInPopup: false,
  afterOnce: "hold" as "hold" | "rest",
  businessPersonaSide: "right" as "right" | "left",
  mobilePeek: {
    business: "right",
    solo: "left",
    complete: "right",
  } as Record<WalletPlanId, "left" | "right">,
  breakpoints: {
    md: 768,
    lg: 1024,
    xl: 1280,
    xlWide: 1400,
    xxl: 1536,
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
    peakY: -96,
    restOutY: -28,
    peakScale: 1.06,
    spring: {
      type: "spring" as const,
      stiffness: 260,
      damping: 15,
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
    gapAboveWalletPx: 58,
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
    endGapAboveCardPx: 10,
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
  walletSizes: {
    desktopMaxW: 410,
    desktopBodyH: 330,
    desktopSidePeekH: 115,
    desktopBusinessPeekH: 115,
    mobileHeight: 240,
  },
} as const;

export interface WalletStatTile {
  icon: "layers" | "users" | "database";
  topLine: string;
  bottomLine: string;
}

export interface BreakpointPlacement {
  /** Integer CSS width (always <= manifest.width) */
  width: number;
  /** Integer CSS height (always <= manifest.height) */
  height: number;
  /** Integer top offset relative to wallet body top edge (negative = rises above lip) */
  topPx?: number;
  /** Integer edge offset relative to wallet left/right edge (negative = extends outward, positive = inset inside wallet bounds) */
  edgeOffsetPx: number;
}

export interface PersonaPlacementConfig {
  basePath: string;
  manifest: PersonaManifest;
  /** Horizontal offset derived from manifest.visualCenterX */
  visualCenterShiftPx: (width: number) => number;
  /** Visual-top adjustment derived from manifest.visualTop */
  visualTopShiftPx: (height: number) => number;
  /** Visual horizontal margin inside the image box (derived from manifest.visualBoundsPx) */
  visualSideInsetPx: (width: number) => number;
  placements: {
    mobile: BreakpointPlacement;
    md: BreakpointPlacement;
    lg: BreakpointPlacement;
    xl: BreakpointPlacement;
    xlWide: BreakpointPlacement;
    xxl: BreakpointPlacement;
  };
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
  popoverBorderGradient: string;
  popoverGlow: string;
  tileBg: string;
  description: string;
  persona: PersonaPlacementConfig;
  fallbackStats: [WalletStatTile, WalletStatTile, WalletStatTile];
}

function buildPersonaPlacement(
  basePath: string,
  manifest: PersonaManifest,
  placements: PersonaPlacementConfig["placements"]
): PersonaPlacementConfig {
  const leftInsetRatio = manifest.visualBoundsPx
    ? manifest.visualBoundsPx.left / manifest.width
    : (1 - manifest.visualWidth) / 2;

  return {
    basePath,
    manifest,
    visualCenterShiftPx: (width: number) =>
      Math.round((0.5 - manifest.visualCenterX) * width),
    visualTopShiftPx: (height: number) =>
      Math.round(-manifest.visualTop * height),
    visualSideInsetPx: (width: number) => Math.round(leftInsetRatio * width),
    placements,
  };
}

export const WALLET_PLAN_META: Record<WalletPlanId, WalletThemeMeta> = {
  solo: {
    id: "solo",
    shortName: "Solo",
    accentHex: "#6D5BFF",
    pillBg: "#F0EBFF",
    pillText: "#6D5BFF",
    walletGradient: "linear-gradient(180deg, #F3EEFF 0%, #DCD0FF 100%)",
    rimGradient: "linear-gradient(180deg, #CDBEFF 0%, #E6DCFF 100%)",
    stitchColor: "rgba(109, 91, 255, 0.45)",
    innerCardBg: "linear-gradient(180deg, #FAF8FF 0%, #EBE3FF 100%)",
    popoverBorderGradient: "linear-gradient(135deg, #6D5BFF 0%, #EC4899 100%)",
    popoverGlow: "0 28px 70px -20px rgba(109, 91, 255, 0.35)",
    tileBg: "#F7F4FF",
    description:
      "Perfect for small businesses getting started with one core module.",
    persona: buildPersonaPlacement("/personas/solo", soloManifest, {
      mobile: { width: 74, height: 146, topPx: -72, edgeOffsetPx: 8 },
      md: { width: 48, height: 95, topPx: -52, edgeOffsetPx: 8 },
      lg: { width: 108, height: 213, edgeOffsetPx: -94 },
      xl: { width: 144, height: 284, edgeOffsetPx: -124 },
      xlWide: { width: 144, height: 284, edgeOffsetPx: -124 },
      xxl: { width: 152, height: 300, edgeOffsetPx: -132 },
    }),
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
    walletGradient: "linear-gradient(180deg, #FFF3EA 0%, #FFD9C0 100%)",
    rimGradient: "linear-gradient(180deg, #FFB98F 0%, #FFD9C0 100%)",
    stitchColor: "rgba(255, 90, 31, 0.45)",
    innerCardBg: "linear-gradient(180deg, #FFF3EA 0%, #FFD9C0 100%)",
    popoverBorderGradient: "linear-gradient(135deg, #FF5A1F 0%, #FF4D8D 100%)",
    popoverGlow: "0 30px 80px -20px rgba(255, 90, 31, 0.4)",
    tileBg: "#FFF7F2",
    description:
      "Ideal for growing businesses that need multiple modules and more control.",
    // Contained inside [wallet.left + 8px, wallet.right - 8px], lower ~28% tucked behind z-30 body lip
    persona: buildPersonaPlacement("/personas/business", businessManifest, {
      mobile: { width: 74, height: 90, topPx: -64, edgeOffsetPx: 9 },
      md: { width: 46, height: 56, topPx: -41, edgeOffsetPx: 8 },
      lg: { width: 46, height: 56, topPx: -41, edgeOffsetPx: 8 },
      xl: { width: 60, height: 73, topPx: -52, edgeOffsetPx: 8 },
      xlWide: { width: 70, height: 85, topPx: -60, edgeOffsetPx: 8 },
      xxl: { width: 68, height: 83, topPx: -58, edgeOffsetPx: 8 },
    }),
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
    walletGradient: "linear-gradient(180deg, #EAFBF0 0%, #C9F0D6 100%)",
    rimGradient: "linear-gradient(180deg, #A8E6BF 0%, #CFF3DC 100%)",
    stitchColor: "rgba(22, 163, 74, 0.45)",
    innerCardBg: "linear-gradient(180deg, #F7FDF9 0%, #DCF7E6 100%)",
    popoverBorderGradient: "linear-gradient(135deg, #16A34A 0%, #14B8A6 100%)",
    popoverGlow: "0 28px 70px -20px rgba(22, 163, 74, 0.3)",
    tileBg: "#F2FCF5",
    description:
      "A complete solution for established businesses with advanced needs.",
    persona: buildPersonaPlacement("/personas/complete", completeManifest, {
      mobile: { width: 56, height: 146, topPx: -72, edgeOffsetPx: 8 },
      md: { width: 42, height: 109, topPx: -52, edgeOffsetPx: 8 },
      lg: { width: 96, height: 250, edgeOffsetPx: -82 },
      xl: { width: 120, height: 312, edgeOffsetPx: -104 },
      xlWide: { width: 120, height: 312, edgeOffsetPx: -104 },
      xxl: { width: 130, height: 339, edgeOffsetPx: -112 },
    }),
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
