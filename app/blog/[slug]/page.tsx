import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Clock, Tag, Calendar, ChevronLeft, BookOpen, CheckCircle } from 'lucide-react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { SocialShare } from '@/components/content/social-share'
import { MarkdownRenderer } from '@/components/content/markdown-renderer'
import { BlogArticleShell } from '@/components/blog/BlogArticleShell'
import { BlogBreadcrumb } from '@/components/blog/BlogBreadcrumb'
import { BlogArticleToc } from '@/components/blog/BlogArticleToc'
import { BlogRelatedArticles } from '@/components/blog/BlogRelatedArticles'
import { BlogNewsletterBanner } from '@/components/blog/BlogNewsletterBanner'
import { formatBlogDate, getCategoryBadgeStyle } from '@/components/blog/BlogUtils'
import { getBlogPost, getAllBlogPosts, extractToc, getBlogPostImages } from '@/lib/content'
import { generateMetadata as genMeta, articleSchema, breadcrumbSchema, webpageSchema, renderJsonLd } from '@/lib/seo'
import { siteConfig } from '@/lib/seo-config'
import '../blog.css'
import './article.css'

const FEATURED_IMAGE_WIDTH = 1254
const FEATURED_IMAGE_HEIGHT = 1254

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post) return {}

  return genMeta({
    title: post.title,
    description: post.description,
    url: `${siteConfig.url}/blog/${post.slug}`,
    image: post.featuredImage,
    imageAlt: post.title,
    imageWidth: FEATURED_IMAGE_WIDTH,
    imageHeight: FEATURED_IMAGE_HEIGHT,
    type: 'article',
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    author: post.author.name,
  })
}

export async function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({ slug: post.slug }))
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post) notFound()

  const toc = extractToc(post.content)
  const allPosts = getAllBlogPosts()
  const related = allPosts
    .filter((p) => p.slug !== post.slug && p.category === post.category)
    .slice(0, 3)

  const postUrl = `${siteConfig.url}/blog/${post.slug}`
  const badge = getCategoryBadgeStyle(post.category)

  const schemas = [
    webpageSchema({
      title: post.title,
      description: post.description,
      url: postUrl,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt ?? post.publishedAt,
      breadcrumbs: [
        { name: 'Home', url: siteConfig.url },
        { name: 'Blog', url: `${siteConfig.url}/blog` },
        { name: post.title, url: postUrl },
      ],
    }),
    breadcrumbSchema([
      { name: 'Home', url: siteConfig.url },
      { name: 'Blog', url: `${siteConfig.url}/blog` },
      { name: post.title, url: postUrl },
    ]),
    articleSchema({
      title: post.title,
      description: post.description,
      publishedAt: post.publishedAt,
      updatedAt: post.updatedAt,
      author: post.author.name,
      authorUrl: `${siteConfig.url}/about`,
      url: postUrl,
      image: post.featuredImage,
      imageAlt: post.title,
      imageWidth: FEATURED_IMAGE_WIDTH,
      imageHeight: FEATURED_IMAGE_HEIGHT,
      images: getBlogPostImages(post),
      wordCount: post.content.replace(/[#*`>\[\]!_~]/g, '').split(/\s+/).length,
      articleBody: post.content,
    }),
  ]

  return (
    <div className="min-h-dvh bg-background bl-page-wrapper">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: renderJsonLd({ '@context': 'https://schema.org', '@graph': schemas }),
        }}
        key="blog-post-schemas"
      />
      <SiteHeader />

      <BlogArticleShell>
        {/* Top Breadcrumb & Back to Blog row */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 max-w-full [&>nav]:mb-0 [&_li:last-child>span]:truncate [&_li:last-child>span]:max-w-[220px] sm:[&_li:last-child>span]:max-w-[380px] [&_li:last-child>span]:inline-block [&_li:last-child>span]:align-bottom">
            <BlogBreadcrumb items={[{ label: 'Blog', href: '/blog' }, { label: post.title }]} />
          </div>

          <Link
            href="/blog"
            className="bl-surface bl-pill-hover bl-focus-ring inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13.5px] font-semibold text-[var(--bl-ink-2)] hover:text-[var(--bl-primary)]"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            <span>Back to Blog</span>
          </Link>
        </div>

        <article>
          {/* Editorial Article Header */}
          <header className="mx-auto max-w-[780px] text-left">
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[12.5px] font-bold tracking-wide"
                style={{ color: badge.text, backgroundColor: badge.bg }}
              >
                <BookOpen className="size-3.5" aria-hidden="true" />
                {post.category}
              </span>
              {post.updatedAt && post.updatedAt !== post.publishedAt && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ccfbf1] px-3 py-1 text-[12.5px] font-bold text-[#0f766e]">
                  <CheckCircle className="size-3.5" aria-hidden="true" />
                  Updated
                </span>
              )}
            </div>

            <h1 className="font-display font-bold tracking-tight text-[clamp(2rem,1.35rem+2.1vw,3.1rem)] leading-[1.12] text-[var(--bl-ink)]">
              {post.title}
            </h1>

            {post.description && (
              <p className="mt-4 text-[17px] sm:text-[18.5px] leading-[1.6] text-[var(--bl-ink-2)]">
                {post.description}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-[var(--bl-surface-border)] py-4">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[13.5px] font-medium text-[var(--bl-ink-3)]">
                <div className="flex items-center gap-2.5">
                  <div className="grid size-9 place-items-center rounded-full bg-[var(--bl-lilac-100)] text-xs font-bold text-[var(--bl-primary)]">
                    {post.author.name.charAt(0)}
                  </div>
                  <div>
                    <span className="font-semibold text-[var(--bl-ink)]">{post.author.name}</span>
                    {post.author.role && (
                      <p className="text-[12px] text-[var(--bl-ink-3)]">{post.author.role}</p>
                    )}
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="size-4" aria-hidden="true" />
                  <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt)}</time>
                </span>

                {post.updatedAt && post.updatedAt !== post.publishedAt && (
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle className="size-4" aria-hidden="true" />
                    Updated: <time dateTime={post.updatedAt}>{formatBlogDate(post.updatedAt)}</time>
                  </span>
                )}

                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-4" aria-hidden="true" />
                  {post.readingTime} min read
                </span>
              </div>

              <SocialShare title={post.title} url={postUrl} />
            </div>
          </header>

          {/* Featured Cover Image */}
          {post.featuredImage && (
            <div className="mx-auto my-8 max-w-[600px]">
              <div className="relative aspect-square w-full overflow-hidden rounded-[28px] border-[6px] border-white dark:border-white/15 bg-[var(--bl-lilac-100)] shadow-[var(--bl-shadow-card)]">
                <Image
                  src={post.featuredImage}
                  alt={post.title}
                  width={FEATURED_IMAGE_WIDTH}
                  height={FEATURED_IMAGE_HEIGHT}
                  sizes="(min-width: 768px) 600px, 100vw"
                  priority
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}

          {/* Main Reading Layout: Two-column when TOC exists, centered single column otherwise */}
          <div
            className={
              toc.length > 0
                ? 'mt-10 flex flex-col lg:grid lg:grid-cols-[minmax(0,740px)_256px] lg:items-start lg:justify-between lg:gap-10'
                : 'mx-auto mt-10 max-w-[760px]'
            }
          >
            {toc.length > 0 && (
              <div className="order-1 lg:order-2 lg:sticky lg:top-[calc(var(--nav-top,16px)+var(--nav-h,64px)+24px)]">
                <BlogArticleToc items={toc} />
              </div>
            )}

            <div className="order-2 lg:order-1 min-w-0">
              <div className="bl-surface rounded-[28px] p-6 sm:p-8 lg:p-10">
                {/* TL;DR Callout */}
                <div className="mb-8 rounded-[20px] border-l-4 border-[var(--bl-primary)] bg-[var(--bl-lilac-50)] p-5">
                  <p className="text-[12px] font-bold uppercase tracking-wider text-[var(--bl-primary)]">
                    TL;DR
                  </p>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--bl-ink-2)]">
                    {post.description}
                  </p>
                  {post.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-[var(--bl-surface-solid)] px-2.5 py-0.5 text-[12px] font-medium text-[var(--bl-ink-3)] border border-[var(--bl-surface-border)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Article Body */}
                <div className="bl-prose">
                  <MarkdownRenderer content={post.content} />
                </div>
              </div>

              {/* Article Footer / Tags */}
              {post.tags.length > 0 && (
                <div className="bl-surface mt-8 rounded-[24px] p-5 sm:p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="font-display text-sm font-bold text-[var(--bl-ink)]">Tags</p>
                    <div className="flex flex-wrap gap-2" role="list" aria-label="Article tags">
                      {post.tags.map((tag) => (
                        <span
                          key={tag}
                          role="listitem"
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bl-lilac-100)] px-3 py-1 text-xs font-semibold text-[var(--bl-primary)]"
                        >
                          <Tag className="size-3" aria-hidden="true" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Related Articles */}
          <BlogRelatedArticles posts={related} />
        </article>

        {/* Closing Newsletter / Wishlist Banner */}
        <BlogNewsletterBanner />
      </BlogArticleShell>

      <SiteFooter />
    </div>
  )
}
