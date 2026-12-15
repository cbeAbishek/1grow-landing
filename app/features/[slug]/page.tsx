import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Reveal } from "@/components/reveal";
import { FeatureDetailHero } from "@/components/features/FeatureDetailHero";
import { PeachBackdrop } from "@/components/features/PeachBackdrop";
import { getItemStyle } from "@/components/features/featureCategories";
import { features, getFeatureBySlug, getAllFeatureSlugs } from "@/data/features";
import "@/components/use-cases/use-cases.css";
import {
  ArrowRight,
  Check,
  ChevronRight,
  HelpCircle,
  Sparkles,
  Star,
} from "lucide-react";
import type { Metadata } from "next";
import {
  generateMetadata as genMeta,
  webpageSchema,
  breadcrumbSchema,
  faqSchema,
  renderJsonLd,
} from "@/lib/seo";
import { siteConfig } from "@/lib/seo-config";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return getAllFeatureSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const feature = getFeatureBySlug(slug);
  if (!feature) return { title: "Feature Not Found - 1Grow" };

  return genMeta({
    title: `${feature.name} - 1Grow Feature`,
    description: feature.description,
    url: `${siteConfig.url}/features/${feature.slug}`,
  });
}

export default async function FeaturePage({ params }: PageProps) {
  const { slug } = await params;
  const feature = getFeatureBySlug(slug);

  if (!feature) notFound();

  const featureUrl = `${siteConfig.url}/features/${feature.slug}`;
  const relatedFeatures = features
    .filter((f) => f.category === feature.category && f.slug !== feature.slug)
    .slice(0, 3);

  const schemas = [
    webpageSchema({
      title: `${feature.name} - 1Grow Feature`,
      description: feature.description,
      url: featureUrl,
      breadcrumbs: [
        { name: "Home", url: siteConfig.url },
        { name: "Features", url: `${siteConfig.url}/features` },
        { name: feature.name, url: featureUrl },
      ],
    }),
    breadcrumbSchema([
      { name: "Home", url: siteConfig.url },
      { name: "Features", url: `${siteConfig.url}/features` },
      { name: feature.name, url: featureUrl },
    ]),
    ...(feature.faqs.length > 0
      ? [
          faqSchema(
            feature.faqs.map((f) => ({
              question: f.question,
              answer: f.answer,
            }))
          ),
        ]
      : []),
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
        key="feature-schemas"
      />
      <SiteHeader />

      <main className="relative isolate flex-1 overflow-x-clip bg-[#FFF4EE]">
        <PeachBackdrop />

        <div className="relative z-10 mx-auto w-full max-w-[1520px] px-4 pb-16 sm:px-8 sm:pb-20 xl:px-10 xl:pb-24">
          {/* Hero */}
          <FeatureDetailHero
            category={feature.category}
            name={feature.name}
            tagline={feature.tagline}
          />

          {/* Stats + Overview Panel */}
          <section className="mt-6 md:mt-8">
            <Reveal>
              <div
                className="relative overflow-hidden rounded-[clamp(24px,3.3vw,48px)] border border-white p-6 shadow-[0_24px_60px_-28px_rgba(130,85,60,0.22)] sm:p-8 xl:p-10"
                style={{
                  background:
                    "linear-gradient(135deg, #FFF6F1 0%, #FFEFE6 100%)",
                }}
              >
                {/* Decorative corner blob */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#FFE4D0] opacity-55 sm:h-64 sm:w-64"
                />

                <div className="relative z-10 flex flex-col gap-8 lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-10">
                  <div>
                    <span className="inline-flex h-[26px] items-center gap-1.5 rounded-full bg-[#FFE5D6] px-3 text-[11.5px] font-extrabold uppercase tracking-[0.04em] text-[#8A2A0E]">
                      <Sparkles className="size-3.5 text-[#FF5A1F]" aria-hidden="true" />
                      Overview
                    </span>
                    <p className="mt-4 text-[16px] font-medium leading-[1.6] text-[#3A3F58] sm:text-[18px]">
                      {feature.description}
                    </p>
                  </div>

                  {feature.stats && feature.stats.length > 0 && (
                    <div className="grid grid-cols-3 gap-3 sm:gap-4">
                      {feature.stats.map((stat) => (
                        <div
                          key={stat.label}
                          className="rounded-[20px] border border-[#F3E6DE] bg-white p-4 text-center shadow-[0_10px_24px_-16px_rgba(120,80,55,0.22)] sm:p-5"
                        >
                          <div className="font-display text-2xl font-extrabold tracking-tight text-[#FF5A1F] sm:text-3xl xl:text-[34px]">
                            {stat.value}
                          </div>
                          <div className="mt-1.5 text-xs font-semibold leading-snug text-[#4B5068] sm:text-[13.5px]">
                            {stat.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </Reveal>
          </section>

          {/* Key Capabilities */}
          <section
            className="mt-16 md:mt-20"
            aria-labelledby="capabilities-heading"
          >
            <Reveal className="text-center">
              <span className="inline-flex h-[28px] items-center gap-1.5 rounded-full bg-[#FFE3D2] px-3.5 text-[12px] font-extrabold uppercase tracking-[0.04em] text-[#8A2A0E]">
                <Star className="size-3.5 fill-[#FF5A1F] text-[#FF5A1F]" aria-hidden="true" />
                Key Capabilities
              </span>
              <h2
                id="capabilities-heading"
                className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#15183A] sm:text-3xl xl:text-[36px]"
              >
                What&apos;s Included
              </h2>
            </Reveal>

            <Reveal delay={0.08}>
              <div className="mx-auto mt-8 grid max-w-5xl gap-3.5 sm:grid-cols-2">
                {feature.highlights.map((highlight) => (
                  <div
                    key={highlight}
                    className="uc-hover-lift flex items-center gap-3.5 rounded-[20px] border border-[#F3E6DE] bg-white p-4 shadow-[0_10px_24px_-16px_rgba(120,80,55,0.22)] transition-all duration-200 sm:p-5"
                  >
                    <div className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-[#FFF0E5] text-[#FF5A1F]">
                      <Check className="size-4" strokeWidth={2.5} aria-hidden="true" />
                    </div>
                    <span className="text-[14.5px] font-semibold leading-snug text-[#15183A] sm:text-[15.5px]">
                      {highlight}
                    </span>
                  </div>
                ))}
              </div>
            </Reveal>
          </section>

          {/* Benefits */}
          <section
            className="mt-16 md:mt-20"
            aria-labelledby="benefits-heading"
          >
            <Reveal className="text-center">
              <span className="inline-flex h-[28px] items-center rounded-full bg-[#FFE3B8] px-3.5 text-[12px] font-extrabold uppercase tracking-[0.04em] text-[#E8590C]">
                Why 1Grow
              </span>
              <h2
                id="benefits-heading"
                className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#15183A] sm:text-3xl xl:text-[36px]"
              >
                Why You Will Love It
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-[15px] font-medium text-[#4B5068] sm:text-[17px]">
                Designed to solve real operational challenges, not just check boxes.
              </p>
            </Reveal>

            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {feature.benefits.map((benefit, i) => {
                const itemStyle = getItemStyle(i);
                const BenefitIcon = benefit.icon;
                return (
                  <Reveal key={benefit.title} delay={i * 0.08}>
                    <div className="uc-hover-lift group h-full rounded-[24px] border border-[#F3E6DE] bg-white p-6 shadow-[0_10px_24px_-16px_rgba(120,80,55,0.22)] transition-all duration-200 sm:p-7">
                      <div
                        className="grid size-13 place-items-center rounded-[16px]"
                        style={{
                          backgroundColor: itemStyle.plate,
                          color: itemStyle.iconColor,
                        }}
                      >
                        <BenefitIcon className="size-6" strokeWidth={1.8} aria-hidden="true" />
                      </div>
                      <h3 className="mt-5 font-display text-lg font-extrabold text-[#15183A] sm:text-xl">
                        {benefit.title}
                      </h3>
                      <p className="mt-2 text-[14.5px] font-medium leading-relaxed text-[#4B5068]">
                        {benefit.description}
                      </p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </section>

          {/* How Others Use It */}
          <section
            className="mt-16 md:mt-20"
            aria-labelledby="usecases-heading"
          >
            <Reveal className="text-center">
              <span className="inline-flex h-[28px] items-center rounded-full bg-[#FFE5D6] px-3.5 text-[12px] font-extrabold uppercase tracking-[0.04em] text-[#8A2A0E]">
                In Practice
              </span>
              <h2
                id="usecases-heading"
                className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#15183A] sm:text-3xl xl:text-[36px]"
              >
                How Others Use It
              </h2>
            </Reveal>

            <div className="mt-10 grid gap-5 sm:grid-cols-3">
              {feature.useCases.map((useCase, i) => (
                <Reveal key={useCase.title} delay={i * 0.08}>
                  <div className="uc-hover-lift h-full rounded-[24px] border border-[#F3E6DE] bg-white p-6 shadow-[0_10px_24px_-16px_rgba(120,80,55,0.22)] transition-all duration-200">
                    <div className="flex items-center gap-2 text-[#FF5A1F]">
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[#FFF0E5]">
                        <ChevronRight className="size-4" aria-hidden="true" />
                      </span>
                      <h3 className="font-display text-[17px] font-extrabold text-[#15183A]">
                        {useCase.title}
                      </h3>
                    </div>
                    <p className="mt-3 text-[14.5px] font-medium leading-relaxed text-[#4B5068]">
                      {useCase.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          {/* FAQs */}
          {feature.faqs.length > 0 && (
            <section
              className="mx-auto mt-16 max-w-3xl md:mt-20"
              aria-labelledby="faq-heading"
            >
              <Reveal className="text-center">
                <span className="inline-flex h-[28px] items-center rounded-full bg-[#FFE3B8] px-3.5 text-[12px] font-extrabold uppercase tracking-[0.04em] text-[#E8590C]">
                  FAQ
                </span>
                <h2
                  id="faq-heading"
                  className="mt-3 font-display text-2xl font-extrabold tracking-tight text-[#15183A] sm:text-3xl"
                >
                  Frequently Asked Questions
                </h2>
              </Reveal>

              <div className="mt-8 space-y-3.5">
                {feature.faqs.map((faq, i) => (
                  <Reveal key={faq.question} delay={i * 0.05}>
                    <details className="group rounded-[20px] border border-[#F3E6DE] bg-white shadow-[0_8px_20px_-14px_rgba(120,80,55,0.18)] transition-all hover:border-[#FF5A1F]/30">
                      <summary className="flex cursor-pointer list-none items-center gap-3 p-5 font-display text-[15.5px] font-bold text-[#15183A] [&::-webkit-details-marker]:hidden">
                        <HelpCircle
                          className="size-5 shrink-0 text-[#FF5A1F]"
                          aria-hidden="true"
                        />
                        <span>{faq.question}</span>
                        <ChevronRight
                          className="ml-auto size-4 shrink-0 text-[#4B5068] transition-transform group-open:rotate-90"
                          aria-hidden="true"
                        />
                      </summary>
                      <div className="px-5 pb-5 pl-13 text-[14.5px] font-medium leading-relaxed text-[#4B5068]">
                        {faq.answer}
                      </div>
                    </details>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {/* CTA Banner */}
          <section className="mx-auto mt-16 max-w-4xl md:mt-20">
            <Reveal>
              <div
                className="relative overflow-hidden rounded-[clamp(24px,3.3vw,48px)] border border-white p-8 text-center shadow-[0_24px_60px_-28px_rgba(130,85,60,0.22)] sm:p-12"
                style={{
                  background:
                    "linear-gradient(135deg, #FFF6F1 0%, #FFEFE6 100%)",
                }}
              >
                <div
                  className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full bg-[#FFE4D0] opacity-60"
                  aria-hidden="true"
                />
                <div className="relative z-10">
                  <h2 className="font-display text-2xl font-extrabold text-[#15183A] sm:text-3xl">
                    Ready to Transform Your {feature.category.toLowerCase()}?
                  </h2>
                  <p className="mx-auto mt-3 max-w-xl text-[15px] font-medium text-[#4B5068] sm:text-[17px]">
                    Join hundreds of institutes already using 1Grow to
                    streamline their operations.
                  </p>
                  <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                    <Link
                      href="/contact"
                      className="inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#FF5A1F] px-8 text-[15px] font-bold text-white shadow-[0_14px_28px_-14px_rgba(255,90,31,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#E8590C]"
                      aria-label="Contact sales to learn more"
                    >
                      Talk to Sales
                    </Link>
                  </div>
                </div>
              </div>
            </Reveal>
          </section>

          {/* Related Features */}
          {relatedFeatures.length > 0 && (
            <section
              className="mt-16 md:mt-20"
              aria-labelledby="related-heading"
            >
              <Reveal className="text-center">
                <h2
                  id="related-heading"
                  className="font-display text-2xl font-extrabold tracking-tight text-[#15183A] sm:text-3xl"
                >
                  Related Features
                </h2>
              </Reveal>

              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {relatedFeatures.map((related, i) => {
                  const RelatedIcon = related.icon;
                  const itemStyle = getItemStyle(i);
                  return (
                    <Reveal key={related.slug} delay={i * 0.08}>
                      <article
                        style={
                          {
                            "--uc-item-accent": itemStyle.accent,
                            "--uc-item-border": `${itemStyle.accent}99`,
                          } as React.CSSProperties
                        }
                        className="uc-item-card uc-hover-lift group relative flex h-full min-h-[96px] items-center gap-4 rounded-[22px] border border-[#F3E6DE] bg-white p-4 shadow-[0_10px_24px_-16px_rgba(120,80,55,0.22)] transition-all duration-200"
                      >
                        <span
                          aria-hidden="true"
                          className="flex size-14 shrink-0 items-center justify-center rounded-[16px]"
                          style={{ backgroundColor: itemStyle.plate }}
                        >
                          <RelatedIcon
                            className="size-7"
                            style={{ color: itemStyle.iconColor }}
                            strokeWidth={1.8}
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-[17px] font-extrabold leading-tight text-[#15183A]">
                            <Link
                              href={`/features/${related.slug}`}
                              aria-label={`Learn about ${related.name}`}
                              className="after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none"
                            >
                              {related.name}
                            </Link>
                          </h3>
                          <p className="mt-1 line-clamp-2 text-[13.5px] font-medium leading-snug text-[#4B5068]">
                            {related.tagline}
                          </p>
                        </div>
                        <span
                          aria-hidden="true"
                          className="uc-item-arrow-circle flex size-8 shrink-0 items-center justify-center rounded-full border-[1.5px] bg-white transition-all duration-200"
                        >
                          <ArrowRight
                            className="uc-arrow-nudge size-4 transition-transform duration-200"
                            strokeWidth={2.2}
                          />
                        </span>
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
