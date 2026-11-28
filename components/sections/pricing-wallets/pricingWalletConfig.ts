import type { PricingPersona } from "@/data/pricing";

export const PRICING_WALLETS_ROUTES = {
  comparePlans: "/pricing",
  viewDetails: "/pricing",
  startTrialFallback: "/wishlist",
} as const;

export const PRICING_WALLET_CONFIG = {
  autoOpenBusinessOnView: false,
  showPriceInPopup: false,
  afterOnce: "hold" as "hold" | "loop",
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
    popoverOpenDelayMs: 350,
    switchDelayMs: 160,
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
    gapAboveWalletPx: 26,
    tailTipGapPx: 8,
    tailHalfBasePx: 14,
    tailClampInsetPx: 32,
    spring: {
      type: "spring" as const,
      stiffness: 300,
      damping: 24,
    },
    exitDurationSec: 0.16,
    staggerStepSec: 0.045,
  },
  walletSizes: {
    desktopMaxW: 410,
    desktopBodyH: 330,
    desktopSidePeekH: 115,
    desktopBusinessPeekH: 185,
    mobileHeight: 200,
  },
} as const;

export type WalletPlanId = "solo" | "business" | "complete";

export interface WalletStatTile {
  icon: "layers" | "users" | "database";
  topLine: string;
  bottomLine: string;
}

export interface PersonaPlacementConfig {
  src: string;
  stillSrc: string;
  width: number;
  height: number;
  scale: number;
  /** Horizontal offset (% of image width) to align character visual center to container center */
  visualCenterOffsetX: number;
  /** Vertical offset (% of image height) to remove uneven top transparent padding */
  visualTopOffset: string;
  /** Fallback GIF loop duration (ms) if binary GCE parsing cannot determine duration */
  gifDurationMs: number;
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
    persona: {
      src: "/assert/solo-agent.gif",
      stillSrc: "/assert/solo-agent-still.png",
      width: 201,
      height: 396,
      scale: 1,
      visualCenterOffsetX: 0,
      visualTopOffset: "-1.5%",
      gifDurationMs: 1600,
    },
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
    innerCardBg: "linear-gradient(180deg, #FFFDFB 0%, #FFEFE5 100%)",
    popoverBorderGradient: "linear-gradient(135deg, #FF5A1F 0%, #FF4D8D 100%)",
    popoverGlow: "0 30px 80px -20px rgba(255, 90, 31, 0.4)",
    tileBg: "#FFF7F2",
    description:
      "Ideal for growing businesses that need multiple modules and more control.",
    persona: {
      src: "/assert/business-agent.gif",
      stillSrc: "/assert/business-agent-still.png",
      width: 337,
      height: 410,
      scale: 1.62,
      visualCenterOffsetX: -6.5,
      visualTopOffset: "-1.5%",
      gifDurationMs: 1260,
    },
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
    persona: {
      src: "/assert/businessman-crossing-arms.gif",
      stillSrc: "/assert/businessman-crossing-arms-still.png",
      width: 134,
      height: 349,
      scale: 1,
      visualCenterOffsetX: 5.6,
      visualTopOffset: "-1.7%",
      gifDurationMs: 1920,
    },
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
