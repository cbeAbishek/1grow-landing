export type UseCaseCategory = "training" | "rental" | "event";

export type UseCasePlaceholderIcon =
  | "IndianRupee"
  | "GraduationCap"
  | "CalendarCheck"
  | "Bell"
  | "Package"
  | "CalendarHeart";

export interface UseCaseTheme {
  bgFrom: string;
  bgTo: string;
  wave: string;
  tagBg: string;
  tagText: string;
  accent: string;
  accentShadow: string;
  contactShadow: string;
}

export interface UseCaseItem {
  id: string;
  category: UseCaseCategory;
  tag: string;
  title: string;
  description: string;
  href: string;
  /** Real illustration asset path (null = use styled placeholder icon plate) */
  illustrationSrc: string | null;
  placeholderIcon: UseCasePlaceholderIcon;
  theme: UseCaseTheme;
}

/**
 * Single source of truth for Use Cases artwork paths.
 * Swap `null` values to public asset paths (e.g. "/assert/usecases-hero.png")
 * when bespoke raster/SVG illustrations are added.
 */
export const USE_CASES_ASSETS = {
  heroSrc: null as string | null,
  cards: {
    "fee-collection": null as string | null,
    "student-management": null as string | null,
    attendance: null as string | null,
    notifications: null as string | null,
    "rental-business": null as string | null,
    "event-business": null as string | null,
  },
} as const;

export const useCases: UseCaseItem[] = [
  {
    id: "fee-collection",
    category: "rental",
    tag: "FEE COLLECTION",
    title: "How to collect fees online",
    description:
      "Set up automated payment collection with WhatsApp reminders and receipts.",
    href: "#",
    illustrationSrc: USE_CASES_ASSETS.cards["fee-collection"],
    placeholderIcon: "IndianRupee",
    theme: {
      bgFrom: "#FFF4EC",
      bgTo: "#FFE7D6",
      wave: "#FFD9C2",
      tagBg: "#FFE1D2",
      tagText: "#B93812",
      accent: "#FF6A2B",
      accentShadow: "rgba(255, 106, 43, 0.35)",
      contactShadow: "rgba(255, 106, 43, 0.25)",
    },
  },
  {
    id: "student-management",
    category: "training",
    tag: "STUDENT MANAGEMENT",
    title: "How to manage dance students",
    description:
      "Track student progress, attendance, and batch assignments.",
    href: "#",
    illustrationSrc: USE_CASES_ASSETS.cards["student-management"],
    placeholderIcon: "GraduationCap",
    theme: {
      bgFrom: "#F6F1FF",
      bgTo: "#E9DDFF",
      wave: "#DCCBFF",
      tagBg: "#EBDDFF",
      tagText: "#7A2BD9",
      accent: "#7C3AED",
      accentShadow: "rgba(124, 58, 237, 0.35)",
      contactShadow: "rgba(124, 58, 237, 0.25)",
    },
  },
  {
    id: "attendance",
    category: "training",
    tag: "ATTENDANCE",
    title: "How to reduce absent students",
    description:
      "Use automated attendance tracking and parent notifications.",
    href: "#",
    illustrationSrc: USE_CASES_ASSETS.cards.attendance,
    placeholderIcon: "CalendarCheck",
    theme: {
      bgFrom: "#F1F6FF",
      bgTo: "#DCE9FF",
      wave: "#CFE0FF",
      tagBg: "#DCE8FF",
      tagText: "#1E4FD6",
      accent: "#2F6BFF",
      accentShadow: "rgba(47, 107, 255, 0.35)",
      contactShadow: "rgba(47, 107, 255, 0.25)",
    },
  },
  {
    id: "notifications",
    category: "event",
    tag: "NOTIFICATIONS",
    title: "How to send WhatsApp reminders",
    description:
      "Automate fee, class, and event notifications via WhatsApp.",
    href: "#",
    illustrationSrc: USE_CASES_ASSETS.cards.notifications,
    placeholderIcon: "Bell",
    theme: {
      bgFrom: "#FFF6E5",
      bgTo: "#FFEBC8",
      wave: "#FFE0A8",
      tagBg: "#FFE6B3",
      tagText: "#A23509",
      accent: "#F59E0B",
      accentShadow: "rgba(245, 158, 11, 0.35)",
      contactShadow: "rgba(245, 158, 11, 0.25)",
    },
  },
  {
    id: "rental-business",
    category: "rental",
    tag: "RENTAL BUSINESS",
    title: "How to manage rentals",
    description:
      "Track inventory, bookings, dispatch, and returns in real time.",
    href: "#",
    illustrationSrc: USE_CASES_ASSETS.cards["rental-business"],
    placeholderIcon: "Package",
    theme: {
      bgFrom: "#FFF3E4",
      bgTo: "#FFE5C7",
      wave: "#FFD7A8",
      tagBg: "#FFE0A8",
      tagText: "#A23509",
      accent: "#F2542D",
      accentShadow: "rgba(242, 84, 45, 0.35)",
      contactShadow: "rgba(242, 84, 45, 0.25)",
    },
  },
  {
    id: "event-business",
    category: "event",
    tag: "EVENT BUSINESS",
    title: "How to manage event bookings",
    description:
      "Handle enquiries, quotations, budgets, and team assignments.",
    href: "#",
    illustrationSrc: USE_CASES_ASSETS.cards["event-business"],
    placeholderIcon: "CalendarHeart",
    theme: {
      bgFrom: "#FFF0F8",
      bgTo: "#F6DDF3",
      wave: "#EBC9EE",
      tagBg: "#FFD6EA",
      tagText: "#B51758",
      accent: "#EC4899",
      accentShadow: "rgba(236, 72, 153, 0.35)",
      contactShadow: "rgba(236, 72, 153, 0.25)",
    },
  },
];
