import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SolutionsExperience } from "@/components/solutions/SolutionsExperience";
import { siteConfig } from "@/lib/seo-config";
import {
  generateMetadata as genMeta,
  webpageSchema,
  breadcrumbSchema,
  renderJsonLd,
} from "@/lib/seo";

const pageTitle = "Industry Solutions - 1Grow for Academies, Rentals & Events";
const pageDescription =
  "Discover industry-specific solutions from 1Grow. Purpose-built for dance academies, music schools, rental businesses, event companies, yoga studios, and more.";
const pageUrl = `${siteConfig.url}/solutions`;

export const metadata: Metadata = genMeta({
  title: pageTitle,
  description: pageDescription,
  url: pageUrl,
});

const schemas = [
  webpageSchema({
    title: pageTitle,
    description: pageDescription,
    url: pageUrl,
    breadcrumbs: [
      { name: "Home", url: siteConfig.url },
      { name: "Solutions", url: pageUrl },
    ],
  }),
  breadcrumbSchema([
    { name: "Home", url: siteConfig.url },
    { name: "Solutions", url: pageUrl },
  ]),
];

export default function SolutionsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFF4EE]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: renderJsonLd({
            "@context": "https://schema.org",
            "@graph": schemas,
          }),
        }}
        key="solutions-schemas"
      />
      <SiteHeader />
      <SolutionsExperience />
      <SiteFooter />
    </div>
  );
}
