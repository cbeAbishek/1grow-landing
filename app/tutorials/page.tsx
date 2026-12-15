import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { TutorialsExperience } from "@/components/tutorials/TutorialsExperience";
import { getAllTutorials, getAllTutorialCategories } from "@/lib/content";
import {
  generateMetadata as genMeta,
  webpageSchema,
  breadcrumbSchema,
  courseSchema,
  renderJsonLd,
} from "@/lib/seo";
import { siteConfig } from "@/lib/seo-config";

const pageTitle = "Tutorials - Step-by-Step Guides for 1Grow";
const pageDescription =
  "Master 1Grow with our comprehensive step-by-step tutorials. Learn training management, rental operations, event planning, and more with practical guides.";
const pageUrl = `${siteConfig.url}/tutorials`;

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
      { name: "Tutorials", url: pageUrl },
    ],
  }),
  breadcrumbSchema([
    { name: "Home", url: siteConfig.url },
    { name: "Tutorials", url: pageUrl },
  ]),
  courseSchema({
    name: "1Grow Business Management Training",
    description:
      "Comprehensive training on using 1Grow for training institute management, rental business operations, and event company workflows. Learn step-by-step with practical tutorials.",
    url: pageUrl,
    duration: "PT2H",
    courseMode: "online",
    outcome:
      "Master 1Grow platform features including student management, fee collection, inventory tracking, and event planning",
  }),
];

export default function TutorialsPage() {
  const tutorials = getAllTutorials();
  const categories = getAllTutorialCategories();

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
        key="tutorials-schemas"
      />
      <SiteHeader />
      <TutorialsExperience tutorials={tutorials} categories={categories} />
      <SiteFooter />
    </div>
  );
}
