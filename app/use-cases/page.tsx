import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { UseCasesExperience } from "@/components/use-cases/UseCasesExperience";

export const metadata: Metadata = {
  title: "Use Cases | 1Grow",
  description:
    "See how training academies, rental businesses, and event organizers automate daily operations with 1Grow.",
};

export default function UseCasesPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFF4EE]">
      <SiteHeader />
      <UseCasesExperience />
      <SiteFooter />
    </div>
  );
}
