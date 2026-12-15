export type UseCaseCategoryId = "training" | "rental" | "event" | "common";

export type CategoryIconName =
  | "GraduationCap"
  | "Package"
  | "CalendarDays"
  | "Layers";

export type UseCaseItemIconName =
  | "Coins"
  | "Users"
  | "CalendarCheck"
  | "Award"
  | "Package"
  | "MessageSquareMore"
  | "CalendarDays"
  | "Bell";

export interface UseCaseCategoryTheme {
  accent: string;
  selectorSelectedFill: string;
  tagBg: string;
  tagText: string;
  panelBgFrom: string;
  panelBgTo: string;
  blob: string;
  pillBg: string;
  pillStar: string;
  viewAllBorder: string;
  viewAllFill: string;
  viewAllText: string;
  dotInactive: string;
}

export interface UseCaseItemDetails {
  overview: string;
  highlights: string[];
  outcome: string;
  featureHref?: string;
}

export interface UseCaseCategoryItem {
  id: string;
  title: string;
  description: string;
  icon: UseCaseItemIconName;
  /** Optional explicit outline colour when it differs from the item's arrow accent */
  iconColor?: string;
  plate: string;
  accent: string;
  href: string;
  details: UseCaseItemDetails;
}

export interface UseCaseCategoryPanel {
  tag: string;
  headingLines: [string, string];
  description: string;
  /** Real illustration asset path (null = render glossy placeholder tile) */
  illustration: string | null;
  viewAllLabel: string;
  viewAllHref: string;
}

export interface UseCaseCategory {
  id: UseCaseCategoryId;
  label: string;
  shortDescription: string;
  icon: CategoryIconName;
  theme: UseCaseCategoryTheme;
  panel: UseCaseCategoryPanel;
  items: UseCaseCategoryItem[];
}

/**
 * Single source of truth for Use Cases artwork & mascot placement.
 * Swap `null` illustration entries to real paths when bespoke art is added.
 */
export const USE_CASES_ASSETS = {
  mascot: {
    src: "/assert/mascot-usecase.png",
    width: 1358,
    height: 1158,
    /** Visible opaque bbox measured at alpha > 8 */
    bbox: {
      x: 182,
      y: 82,
      w: 1101,
      h: 1049,
    },
    /** True if the raster asset already includes the floating purple app cards */
    includesWindowCards: false,
    /** Placement inside the 2.54:1 cqw hero art stage */
    placement: {
      centerXCqw: 25,
      visibleHeightCqw: 42,
      visibleBottomCqw: 39.37,
    },
  },
  /** Real category illustration assets (visually matched by subject; measured in illustrations.manifest.json) */
  illustrations: {
    training: "/assert/training-usecase.png" as string | null,
    rental: "/assert/event-usecase.png" as string | null,
    event: "/assert/calender-usecase.png" as string | null,
    common: "/assert/common-usecase.png" as string | null,
  },
} as const;

export const USE_CASES_CONFIG = {
  defaultCategoryId: "training" as UseCaseCategoryId,
  /** When true, automatically advances category every 8s (paused on interaction/hidden tab) */
  autoRotate: false,
  autoRotateIntervalMs: 8000,
} as const;

export const useCaseCategories: UseCaseCategory[] = [
  {
    id: "training",
    label: "Training Management",
    shortDescription: "Run and manage your training institute end-to-end.",
    icon: "GraduationCap",
    theme: {
      accent: "#FF5A1F",
      selectorSelectedFill: "#FFF1E6",
      tagBg: "#FFE5D6",
      tagText: "#8A2A0E",
      panelBgFrom: "#FFF6F1",
      panelBgTo: "#FFEFE6",
      blob: "#FFE4D0",
      pillBg: "#FFE3D2",
      pillStar: "#FF5A1F",
      viewAllBorder: "#FF6A2B",
      viewAllFill: "#FFF3EC",
      viewAllText: "#7A1F0E",
      dotInactive: "#F8D5C7",
    },
    panel: {
      tag: "TRAINING MANAGEMENT",
      headingLines: ["Power your", "Training Business"],
      description:
        "Everything you need to manage students, fees, attendance, and academics in one place.",
      illustration: USE_CASES_ASSETS.illustrations.training,
      viewAllLabel: "View All Training Use Cases",
      viewAllHref: "#",
    },
    items: [
      {
        id: "fee-collection",
        title: "Fee Collection",
        description:
          "Set up automated payment collection with WhatsApp reminders and receipts.",
        icon: "Coins",
        iconColor: "#D97706",
        plate: "#FFF1D0",
        accent: "#F26A2E",
        href: "#",
        details: {
          overview:
            "Replace manual fee registers and awkward follow-ups with scheduled payment links, instant digital receipts, and clear dues tracking across every batch.",
          highlights: [
            "Automated WhatsApp & SMS payment reminders before and after due dates",
            "Support for UPI, cards, net banking, installment plans, and partial payments",
            "Instant GST-ready receipts with live pending and collected revenue reports",
          ],
          outcome:
            "Reduce pending fees and finish monthly fee cycles in minutes instead of days.",
          featureHref: "/features/fee-collection",
        },
      },
      {
        id: "student-management",
        title: "Student Management",
        description:
          "Track student progress, attendance, and batch assignments.",
        icon: "Users",
        iconColor: "#7C3AED",
        plate: "#F1E6FF",
        accent: "#EF4A2A",
        href: "#",
        details: {
          overview:
            "Keep a unified 360-degree profile for every student from initial enquiry and trial class to enrollment, batch transfers, and course completion.",
          highlights: [
            "Capture enquiries from WhatsApp, walk-ins, and web forms in one pipeline",
            "Manage batch assignments, skill levels, sibling links, and guardian contacts",
            "Store student documents, fee history, and progress notes per branch",
          ],
          outcome:
            "Zero scattered spreadsheets—every trainer and front-desk staff sees up-to-date records.",
          featureHref: "/features/student-management",
        },
      },
      {
        id: "attendance",
        title: "Attendance",
        description:
          "Use automated attendance tracking and parent notifications.",
        icon: "CalendarCheck",
        iconColor: "#3B6EF5",
        plate: "#E3F0FF",
        accent: "#3B6EF5",
        href: "#",
        details: {
          overview:
            "Mark batch attendance in seconds from mobile or via QR self check-in while keeping parents automatically informed in real time.",
          highlights: [
            "One-tap staff roll call and dynamic QR code check-in at class entry",
            "Instant WhatsApp check-in and absence alerts sent to parents",
            "Batch-wise punctuality, dropout risk, and monthly attendance reports",
          ],
          outcome:
            "Save 15+ minutes per class and improve student retention with proactive follow-ups.",
          featureHref: "/features/student-attendance",
        },
      },
      {
        id: "certificate-generation",
        title: "Certificate Generation",
        description:
          "Create professional certificates for students with one-click generation.",
        icon: "Award",
        iconColor: "#16A34A",
        plate: "#E0F6E6",
        accent: "#EF4A2A",
        href: "#",
        details: {
          overview:
            "Generate branded course completion, belt-promotion, and workshop certificates automatically using verified student and batch records.",
          highlights: [
            "Reusable certificate templates customized with your academy logo and signature",
            "Auto-populated student names, course levels, dates, and serial numbers",
            "Export print-ready PDFs or share digital copies directly with parents",
          ],
          outcome:
            "Eliminate manual design edits and issue hundreds of accurate certificates in one click.",
          featureHref: "/features/reports",
        },
      },
    ],
  },
  {
    id: "rental",
    label: "Rental Management",
    shortDescription: "Manage your rental business operations efficiently.",
    icon: "Package",
    theme: {
      accent: "#F97316",
      selectorSelectedFill: "#FFF3E2",
      tagBg: "#FFE9B0",
      tagText: "#7C3E00",
      panelBgFrom: "#FFF9EE",
      panelBgTo: "#FFF1DC",
      blob: "#FFE7B8",
      pillBg: "#FFEFC2",
      pillStar: "#F59E0B",
      viewAllBorder: "#F5A524",
      viewAllFill: "#FFF6E3",
      viewAllText: "#7C2D0A",
      dotInactive: "#FBDDBB",
    },
    panel: {
      tag: "RENTAL MANAGEMENT",
      headingLines: ["Grow your", "Rental Business"],
      description:
        "Manage inventory, bookings, dispatch, and returns in real time.",
      illustration: USE_CASES_ASSETS.illustrations.rental,
      viewAllLabel: "View All Rental Use Cases",
      viewAllHref: "#",
    },
    items: [
      {
        id: "manage-rentals",
        title: "Manage Rentals",
        description:
          "Track inventory, bookings, dispatch, and returns with real-time updates.",
        icon: "Package",
        iconColor: "#F97316",
        plate: "#FFF1C9",
        accent: "#F97316",
        href: "#",
        details: {
          overview:
            "See real-time stock availability across branches so equipment, costumes, gear, or venues are never double-booked or lost between dispatches.",
          highlights: [
            "Visual availability calendar showing booked, dispatched, and returning items",
            "Dispatch checklists, security deposit tracking, and damage inspections on return",
            "Automated GST invoicing and maintenance logs per asset",
          ],
          outcome:
            "Higher asset utilization and zero double-bookings across warehouses and locations.",
          featureHref: "/features/rental-booking",
        },
      },
      {
        id: "inquiries-crm",
        title: "Inquiries (CRM)",
        description:
          "Capture leads, manage enquiries, and convert them into bookings.",
        icon: "MessageSquareMore",
        iconColor: "#F97316",
        plate: "#FFF1C9",
        accent: "#F97316",
        href: "#",
        details: {
          overview:
            "Track every rental enquiry from WhatsApp, calls, or website forms and turn quotes into confirmed rental orders without losing follow-ups.",
          highlights: [
            "Central lead inbox with required dates, item lists, and customer history",
            "One-click quotation sharing and instant conversion into reserved bookings",
            "Follow-up reminders for your sales team until deposit confirmation",
          ],
          outcome:
            "Convert more enquiries into paid bookings with faster quote turnaround.",
          featureHref: "/features/rental-booking",
        },
      },
    ],
  },
  {
    id: "event",
    label: "Event Management",
    shortDescription: "Plan, organize, and execute events seamlessly.",
    icon: "CalendarDays",
    theme: {
      accent: "#8B5CF6",
      selectorSelectedFill: "#F4EDFF",
      tagBg: "#EDE3FF",
      tagText: "#5B21B6",
      panelBgFrom: "#FAF6FF",
      panelBgTo: "#F1E9FF",
      blob: "#E8DAFF",
      pillBg: "#EBDFFF",
      pillStar: "#7C3AED",
      viewAllBorder: "#8B5CF6",
      viewAllFill: "#F6EFFF",
      viewAllText: "#5B21B6",
      dotInactive: "#E3D8F8",
    },
    panel: {
      tag: "EVENT MANAGEMENT",
      headingLines: ["Run Successful", "Events"],
      description:
        "Plan, organize, and execute events from enquiry to completion.",
      illustration: USE_CASES_ASSETS.illustrations.event,
      viewAllLabel: "View All Event Use Cases",
      viewAllHref: "#",
    },
    items: [
      {
        id: "event-bookings",
        title: "Event Bookings",
        description:
          "Handle enquiries, quotations, budgets, and confirm event bookings.",
        icon: "CalendarDays",
        iconColor: "#8B5CF6",
        plate: "#F1E8FF",
        accent: "#8B5CF6",
        href: "#",
        details: {
          overview:
            "Coordinate timelines, vendor deliverables, team rosters, and client budgets for weddings, corporate galas, and cultural programs in one workspace.",
          highlights: [
            "Live event timeline with milestone checklists and crew assignments",
            "Client quotations, advance schedules, and real-time expense vs budget tracking",
            "Vendor coordination and post-event profitability closure reports",
          ],
          outcome:
            "Deliver on-time events with clear margins and zero last-minute checklist misses.",
          featureHref: "/features/event-planning",
        },
      },
      {
        id: "event-enquiries",
        title: "Event Enquiries",
        description:
          "Capture event leads, track follow-ups, and manage requirements.",
        icon: "Users",
        iconColor: "#8B5CF6",
        plate: "#F1E8FF",
        accent: "#8B5CF6",
        href: "#",
        details: {
          overview:
            "Organize incoming event briefs—dates, venue preferences, guest counts, and budget ranges—and track every proposal from initial call to confirmation.",
          highlights: [
            "Structured requirement capture for weddings, stage shows, and corporate events",
            "Stage-by-stage pipeline visibility from enquiry to proposal and confirmed booking",
            "Automated follow-up tasks assigned to coordinators",
          ],
          outcome:
            "Keep your event sales pipeline organized and respond to clients before competitors.",
          featureHref: "/features/event-planning",
        },
      },
    ],
  },
  {
    id: "common",
    label: "Common Operations",
    shortDescription: "Essential tools that work across all your business types.",
    icon: "Layers",
    theme: {
      accent: "#3B82F6",
      selectorSelectedFill: "#EBF3FF",
      tagBg: "#DCEBFF",
      tagText: "#1E40AF",
      panelBgFrom: "#F3F8FF",
      panelBgTo: "#E8F1FF",
      blob: "#D9E8FF",
      pillBg: "#DDEBFF",
      pillStar: "#2563EB",
      viewAllBorder: "#3B82F6",
      viewAllFill: "#EEF5FF",
      viewAllText: "#1E3A8A",
      dotInactive: "#D4E3F8",
    },
    panel: {
      tag: "COMMON OPERATIONS",
      headingLines: ["Streamline Your", "Operations"],
      description: "Essential tools that work across all your business types.",
      illustration: USE_CASES_ASSETS.illustrations.common,
      viewAllLabel: "View All Common Operations Use Cases",
      viewAllHref: "#",
    },
    items: [
      {
        id: "whatsapp-reminders",
        title: "WhatsApp Reminders",
        description:
          "Automate fee, class, and event notifications via WhatsApp.",
        icon: "Bell",
        iconColor: "#3B82F6",
        plate: "#E4EFFF",
        accent: "#3B82F6",
        href: "#",
        details: {
          overview:
            "Send personalized WhatsApp updates automatically for fee dues, class attendance, rental returns, and upcoming event schedules.",
          highlights: [
            "Automated triggers for fee reminders, attendance alerts, and schedule changes",
            "Dynamic personalization with customer names, batch timings, and payment links",
            "Delivery and read-receipt tracking in Tamil, Hindi, and English",
          ],
          outcome:
            "Reach customers where they already respond—without manual copy-pasting.",
          featureHref: "/features/whatsapp-notifications",
        },
      },
      {
        id: "common-certificate-generation",
        title: "Certificate Generation",
        description:
          "Create professional certificates for students with one-click generation.",
        icon: "Award",
        iconColor: "#3B82F6",
        plate: "#E4EFFF",
        accent: "#3B82F6",
        href: "#",
        details: {
          overview:
            "Produce verified completion documents, achievement certificates, and branded PDFs across your branches in seconds.",
          highlights: [
            "Pre-designed templates linked directly to student and event completion data",
            "Bulk generation for entire batches or workshop cohorts in one click",
            "Instant PDF download and WhatsApp sharing ready",
          ],
          outcome:
            "Save hours of administrative formatting after every batch or workshop.",
          featureHref: "/features/reports",
        },
      },
      {
        id: "staff-management",
        title: "Staff Management",
        description:
          "Assign roles, track performance, and manage schedules across branches.",
        icon: "Users",
        iconColor: "#3B82F6",
        plate: "#E4EFFF",
        accent: "#3B82F6",
        href: "#",
        details: {
          overview:
            "Coordinate trainers, warehouse staff, coordinators, and branch managers with secure role-based access and conflict-free scheduling.",
          highlights: [
            "Granular role permissions for owners, branch managers, trainers, and front desk",
            "Cross-branch trainer and crew availability scheduling without overlaps",
            "Full activity audit trails and branch-wise operational visibility",
          ],
          outcome:
            "Give every team member the exact access they need while keeping data isolated and secure.",
          featureHref: "/features/role-based-access",
        },
      },
    ],
  },
];
