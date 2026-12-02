import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BlogPageShell } from "@/components/blog/BlogPageShell";
import { BlogHero } from "@/components/blog/BlogHero";
import { FeaturedPanel } from "@/components/blog/FeaturedPanel";
import { BlogCategorySection } from "@/components/blog/BlogCategorySection";
import { PostGrid } from "@/components/blog/PostGrid";
import { BlogEmptyState } from "@/components/blog/BlogEmptyState";
import { BlogNewsletterBanner } from "@/components/blog/BlogNewsletterBanner";
import { getAllBlogPosts, getAllBlogCategories } from "@/lib/content";
import { generateMetadata as genMeta, webpageSchema, breadcrumbSchema, renderJsonLd } from "@/lib/seo";
import { siteConfig } from "@/lib/seo-config";
import "./blog.css";

const pageTitle = "Blog - ERP Tips, Case Studies & Business Automation Guides";
const pageDescription =
  "Expert articles on training academy management, rental business operations, event planning, payroll compliance, and SaaS automation for Indian multi-business owners.";
const pageUrl = `${siteConfig.url}/blog`;

export const metadata: Metadata = genMeta({
  title: pageTitle,
  description: pageDescription,
  url: pageUrl,
  image: siteConfig.openGraph.image,
});

const POSTS_PER_PAGE = 9;

const schemas = [
  webpageSchema({
    title: pageTitle,
    description: pageDescription,
    url: pageUrl,
    breadcrumbs: [
      { name: "Home", url: siteConfig.url },
      { name: "Blog", url: pageUrl },
    ],
  }),
  breadcrumbSchema([
    { name: "Home", url: siteConfig.url },
    { name: "Blog", url: pageUrl },
  ]),
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: pageTitle,
    description: pageDescription,
    url: pageUrl,
    isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
    about: {
      "@type": "Organization",
      name: siteConfig.company.name,
      url: siteConfig.url,
    },
    inLanguage: "en_IN",
  },
];

export default function BlogPage({
  searchParams: _searchParams,
}: {
  searchParams: Promise<{ page?: string; category?: string; tag?: string }>;
}) {
  const allPosts = getAllBlogPosts();
  const categories = getAllBlogCategories();

  const posts = allPosts;
  const paginatedPosts = posts.slice(0, POSTS_PER_PAGE);

  const searchItems = allPosts.map((p) => ({
    slug: p.slug,
    title: p.title,
    description: p.description,
    category: p.category,
  }));

  return (
    <div className="min-h-dvh bg-background bl-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: renderJsonLd({ "@context": "https://schema.org", "@graph": schemas }),
        }}
        key="blog-schemas"
      />
      <SiteHeader />

      <BlogPageShell>
        <BlogHero />

        {paginatedPosts[0]?.featured && <FeaturedPanel post={paginatedPosts[0]} />}

        <Suspense>
          <BlogCategorySection categories={categories} searchItems={searchItems} />
        </Suspense>

        {paginatedPosts.length > 0 ? (
          <PostGrid posts={paginatedPosts} />
        ) : (
          <BlogEmptyState />
        )}

        <BlogNewsletterBanner />
      </BlogPageShell>

      <SiteFooter />
    </div>
  );
}
