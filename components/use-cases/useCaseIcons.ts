import {
  Award,
  Bell,
  CalendarCheck,
  CalendarDays,
  Coins,
  GraduationCap,
  Layers,
  MessageSquareMore,
  Package,
  Users,
  type LucideIcon,
} from "lucide-react";
import type {
  CategoryIconName,
  UseCaseItemIconName,
} from "@/data/useCases";

export const CATEGORY_ICONS: Record<CategoryIconName, LucideIcon> = {
  GraduationCap,
  Package,
  CalendarDays,
  Layers,
};

export const USE_CASE_ITEM_ICONS: Record<UseCaseItemIconName, LucideIcon> = {
  Coins,
  Users,
  CalendarCheck,
  Award,
  Package,
  MessageSquareMore,
  CalendarDays,
  Bell,
};
