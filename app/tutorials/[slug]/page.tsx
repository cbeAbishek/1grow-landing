import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2, Tag } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CodeBlock } from "@/components/content/code-block";
import { RelatedPosts } from "@/components/content/related-posts";
import { TutorialDetailHero } from "@/components/tutorials/TutorialDetailHero";
import { PeachBackdrop } from "@/components/features/PeachBackdrop";
import { getTutorial, getAllTutorials } from "@/lib/content";
import {
  generateMetadata as genMeta,
  webpageSchema,
  breadcrumbSchema,
  howToSchema,
  renderJsonLd,
} from "@/lib/seo";
import { siteConfig } from "@/lib/seo-config";
import "@/components/use-cases/use-cases.css";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tutorial = getTutorial(slug);
  if (!tutorial) return {};

  return genMeta({
    title: `${tutorial.title} - Step-by-Step Guide`,
    description: tutorial.description,
    url: `${siteConfig.url}/tutorials/${tutorial.slug}`,
    type: "article",
  });
}

export async function generateStaticParams() {
  return getAllTutorials().map((t) => ({ slug: t.slug }));
}

export default async function TutorialDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const tutorial = getTutorial(slug);
  if (!tutorial) notFound();

  const allTutorials = getAllTutorials();
  const related = allTutorials
    .filter((t) => t.slug !== tutorial.slug && t.category === tutorial.category)
    .slice(0, 3);

  const tutorialUrl = `${siteConfig.url}/tutorials/${tutorial.slug}`;

  const schemas = [
    webpageSchema({
      title: tutorial.title,
      description: tutorial.description,
      url: tutorialUrl,
      breadcrumbs: [
        { name: "Home", url: siteConfig.url },
        { name: "Tutorials", url: `${siteConfig.url}/tutorials` },
        { name: tutorial.title, url: tutorialUrl },
      ],
    }),
    breadcrumbSchema([
      { name: "Home", url: siteConfig.url },
      { name: "Tutorials", url: `${siteConfig.url}/tutorials` },
      { name: tutorial.title, url: tutorialUrl },
    ]),
    howToSchema({
      name: tutorial.title,
      description: tutorial.description,
      totalTime: tutorial.estimatedTime,
      steps: tutorial.steps.map((s) => ({
        name: s.title,
        text: s.content,
      })),
    }),
  ];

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
        key="tutorial-schemas"
      />
      <SiteHeader />

      <main className="relative isolate flex-1 overflow-x-clip bg-[#FFF4EE]">
        <PeachBackdrop />

        <div className="relative z-10 mx-auto w-full max-w-[1520px] px-4 pb-16 sm:px-8 sm:pb-20 xl:px-10 xl:pb-24">
          <TutorialDetailHero tutorial={tutorial} tutorialUrl={tutorialUrl} />

          <article className="mx-auto mt-6 max-w-4xl md:mt-8">
            {tutorial.prerequisites.length > 0 && (
              <div className="mb-8 rounded-[24px] border border-[#F5D6B8] bg-[#FFF8F1] p-6 shadow-[0_12px_30px_-18px_rgba(150,100,70,0.22)]">
                <h2 className="mb-3 flex items-center gap-2 font-display text-[15px] font-extrabold text-[#B45309]">
                  <span
                    className="grid size-6 place-items-center rounded-lg bg-[#FFE3B8] text-xs font-extrabold text-[#E8590C]"
                    aria-hidden="true"
                  >
                    !
                  </span>
                  Prerequisites
                </h2>
                <ul className="space-y-2">
                  {tutorial.prerequisites.map((p) => (
                    <li
                      key={p}
                      className="flex items-center gap-2.5 text-[14.5px] font-medium text-[#4B5068]"
                    >
                      <span
                        className="size-1.5 shrink-0 rounded-full bg-[#FF5A1F]"
                        aria-hidden="true"
                      />
                      <span className="capitalize">{p.replace(/-/g, " ")}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-5">
              {tutorial.steps.map((step, i) => (
                <section
                  key={i}
                  id={`step-${i + 1}`}
                  className="scroll-mt-28 rounded-[24px] border border-[#F3E6DE] bg-white p-6 shadow-[0_12px_30px_-18px_rgba(120,80,55,0.22)] sm:p-8"
                >
                  <div className="flex items-center gap-3.5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-[14px] bg-[#FF5A1F] font-display text-base font-extrabold text-white shadow-[0_10px_20px_-10px_rgba(255,90,31,0.65)]">
                      {i + 1}
                    </span>
                    <h2 className="font-display text-xl font-extrabold tracking-tight text-[#15183A] sm:text-2xl">
                      {step.title}
                    </h2>
                  </div>

                  <div className="mt-4 space-y-4 sm:pl-[54px]">
                    <div className="text-[15.5px] font-medium leading-[1.65] text-[#4B5068]">
                      {step.content.split("\n").map((paragraph, pi) => (
                        <p key={pi} className={pi > 0 ? "mt-3" : ""}>
                          {paragraph}
                        </p>
                      ))}
                    </div>
                    {step.code?.map((c, j) => (
                      <CodeBlock
                        key={j}
                        code={c.code}
                        language={c.language}
                        filename={c.filename}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>

            {/* Completion & Tags Card */}
            <div
              className="mt-10 rounded-[28px] border border-white p-6 shadow-[0_24px_60px_-28px_rgba(130,85,60,0.22)] sm:p-8"
              style={{
                background:
                  "linear-gradient(135deg, #FFF6F1 0%, #FFEFE6 100%)",
              }}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 size-5 shrink-0 text-[#16A34A]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-display text-[15.5px] font-extrabold text-[#15183A]">
                      {tutorial.steps.length} steps &mdash; Tutorial complete
                    </p>
                    <p className="mt-1 text-xs font-medium text-[#4B5068]">
                      Have questions? Reach out on our support channels.
                    </p>
                  </div>
                </div>
                <div
                  className="flex flex-wrap gap-1.5"
                  role="list"
                  aria-label="Tutorial tags"
                >
                  {tutorial.tags.map((tag) => (
                    <span
                      key={tag}
                      role="listitem"
                      className="inline-flex items-center gap-1 rounded-full border border-[#F3E6DE] bg-white px-3 py-1 text-xs font-semibold text-[#4B5068]"
                    >
                      <Tag className="size-3 text-[#FF5A1F]" aria-hidden="true" />
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {related.length > 0 && (
              <div className="mt-12">
                <RelatedPosts
                  items={related}
                  basePath="/tutorials"
                  type="tutorial"
                />
              </div>
            )}
          </article>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
