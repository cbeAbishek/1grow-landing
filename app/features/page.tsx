import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { FeaturesExperience } from "@/components/features/FeaturesExperience";
import { siteConfig } from "@/lib/seo-config";
import {
  generateMetadata as genMeta,
  webpageSchema,
  breadcrumbSchema,
  renderJsonLd,
} from "@/lib/seo";

const pageTitle = "Features - All-in-One Business Management Platform";
const pageDescription =
  "Explore 1Grow features for training academies, rental businesses, and event companies. Student management, inventory tracking, event planning, analytics, and more.";
const pageUrl = `${siteConfig.url}/features`;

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
      { name: "Features", url: pageUrl },
    ],
  }),
  breadcrumbSchema([
    { name: "Home", url: siteConfig.url },
    { name: "Features", url: pageUrl },
  ]),
];

export default function FeaturesPage() {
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
        key="features-schemas"
      />
      <SiteHeader />
      <FeaturesExperience />
      <SiteFooter />
    </div>
  );
}
