import { features, type Feature } from "@/data/features";
import { useCaseCategories, type UseCaseCategoryId } from "@/data/useCases";
import type { LucideIcon } from "lucide-react";
import { GraduationCap, Package, BarChart3, ShieldCheck } from "lucide-react";

export type FeatureCategoryId = "admissions" | "inventory" | "operations" | "platform";

export interface FeatureCategoryConfig {
  id: FeatureCategoryId;
  categoryName: string;
  label: string;
  shortDescription: string;
  icon: LucideIcon;
  themeSourceId: UseCaseCategoryId;
  headingLines: [string, string];
  description: string;
  features: Feature[];
}

const ITEM_PLATE_PALETTE = [
  { plate: "#FFF1D0", iconColor: "#D97706", accent: "#F26A2E" },
  { plate: "#EFE6FF", iconColor: "#7C3AED", accent: "#F26A2E" },
  { plate: "#E6F0FF", iconColor: "#2563EB", accent: "#2563EB" },
  { plate: "#E2F7EC", iconColor: "#16A34A", accent: "#F26A2E" },
  { plate: "#FFE8DD", iconColor: "#EA580C", accent: "#F26A2E" },
];

export function getItemStyle(index: number) {
  return ITEM_PLATE_PALETTE[index % ITEM_PLATE_PALETTE.length];
}

export const featureCategoryConfigs: FeatureCategoryConfig[] = [
  {
    id: "admissions",
    categoryName: "Admissions",
    label: "Admissions",
    shortDescription:
      "Students, attendance, fees, and batch scheduling in one place.",
    icon: GraduationCap,
    themeSourceId: "training",
    headingLines: ["Power your", "Training Institute"],
    description:
      "Manage students, attendance, fees, and batch scheduling for training academies of all sizes.",
    features: features.filter((f) => f.category === "Admissions"),
  },
  {
    id: "inventory",
    categoryName: "Inventory",
    label: "Inventory",
    shortDescription:
      "Track rental items, bookings, dispatch, and event schedules.",
    icon: Package,
    themeSourceId: "rental",
    headingLines: ["Streamline", "Rental & Events"],
    description:
      "Track rental items, bookings, dispatch, returns, and maintenance schedules.",
    features: features.filter((f) => f.category === "Inventory"),
  },
  {
    id: "operations",
    categoryName: "Operations",
    label: "Operations",
    shortDescription:
      "Reports, mobile management, and smart analytics dashboards.",
    icon: BarChart3,
    themeSourceId: "event",
    headingLines: ["Run Smarter", "Daily Operations"],
    description:
      "Access reports, mobile management, and smart analytics dashboards.",
    features: features.filter((f) => f.category === "Operations"),
  },
  {
    id: "platform",
    categoryName: "Platform",
    label: "Platform",
    shortDescription:
      "Enterprise security, role-based access, and cloud scale.",
    icon: ShieldCheck,
    themeSourceId: "common",
    headingLines: ["Built for", "Enterprise Scale"],
    description:
      "Enterprise-grade security, role-based access, and scalable cloud infrastructure.",
    features: features.filter((f) => f.category === "Platform"),
  },
];

export function getThemeForCategory(themeSourceId: UseCaseCategoryId) {
  return (
    useCaseCategories.find((c) => c.id === themeSourceId) ?? useCaseCategories[0]
  );
}
