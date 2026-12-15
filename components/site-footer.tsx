"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  ArrowUp,
  CalendarDays,
  Globe,
  GraduationCap,
  Layers,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { siteConfig } from "@/lib/seo-config";
import mascotsManifest from "@/public/assert/mascots.manifest.json";
import { FooterScene } from "./footer/FooterScene";
import "./footer/site-footer.css";

interface FooterLinkItem {
  label: string;
  href: string;
}

interface FooterColumn {
  title: string;
  barToken: string;
  links: FooterLinkItem[];
}

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: "Product",
    barToken: "var(--ft-bar-product)",
    links: [
      { label: "Features", href: "/features" },
      { label: "Solutions", href: "/solutions" },
      { label: "Pricing", href: "/pricing" },
      { label: "Use Cases", href: "/use-cases" },
    ],
  },
  {
    title: "Resources",
    barToken: "var(--ft-bar-resources)",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Tutorials", href: "/tutorials" },
    ],
  },
  {
    title: "Company",
    barToken: "var(--ft-bar-company)",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Code of Conduct", href: "/code-of-conduct" },
      { label: "Community Guidelines", href: "/community-guidelines" },
    ],
  },
  {
    title: "Legal",
    barToken: "var(--ft-bar-legal)",
    links: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms & Conditions", href: "/terms-and-conditions" },
      { label: "Refund Policy", href: "/refund-policy" },
      { label: "Cookie Policy", href: "/cookie-policy" },
      { label: "Accessibility", href: "/accessibility-statement" },
    ],
  },
];

const PANEL_TILES = [
  {
    label: "Training",
    href: "/solutions#dance-academy",
    icon: GraduationCap,
    bg: "linear-gradient(180deg, var(--ft-blue-tile-top) 0%, var(--ft-blue-tile-bottom) 100%)",
    iconColor: "var(--ft-blue)",
    labelColor: "var(--ft-blue-label)",
  },
  {
    label: "Rental",
    href: "/solutions#rental-business",
    icon: Layers,
    bg: "linear-gradient(180deg, var(--ft-peach-tile-top) 0%, var(--ft-peach-tile-bottom) 100%)",
    iconColor: "var(--ft-peach)",
    labelColor: "var(--ft-ink)",
  },
  {
    label: "Events",
    href: "/solutions#event-company",
    icon: CalendarDays,
    bg: "linear-gradient(180deg, var(--ft-green-tile-top) 0%, var(--ft-green-tile-bottom) 100%)",
    iconColor: "var(--ft-green)",
    labelColor: "var(--ft-ink)",
  },
] as const;

function InstagramGradientIcon() {
  const gradId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg viewBox="0 0 24 24" fill="none" className="size-6" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--ft-ig-1)" />
          <stop offset="35%" stopColor="var(--ft-ig-2)" />
          <stop offset="70%" stopColor="var(--ft-ig-3)" />
          <stop offset="100%" stopColor="var(--ft-ig-4)" />
        </linearGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="5.5"
        ry="5.5"
        stroke={`url(#${gradId})`}
        strokeWidth="2.2"
      />
      <circle cx="12" cy="12" r="4.2" stroke={`url(#${gradId})`} strokeWidth="2.2" />
      <circle cx="17.5" cy="6.5" r="1.4" fill={`url(#${gradId})`} />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/1grow",
    icon: InstagramGradientIcon,
    colorClass: "",
    external: true,
  },
  {
    label: "Official company website",
    href: siteConfig.company.url,
    icon: Globe,
    colorClass: "text-[var(--ft-globe)]",
    external: true,
  },
] as const;

/** Pedestal mascot placement spec strictly scaled by visible bbox (alpha > 8) */
export const FOOTER_MASCOT_SPEC = {
  pedestalPaddingTopCqw: 48,
  visibleHeightCqw: 51,
  overlapBelowLedgeCqw: 3,
  centerXCqw: 51,
} as const;

const PEDESTAL_IVY_LEAVES = [
  { cx: 14, cy: 14, rx: 8, ry: 5, rot: -26, fill: "var(--ft-ivy-1)" },
  { cx: 24, cy: 10, rx: 7, ry: 4.5, rot: 14, fill: "var(--ft-ivy-2)" },
  { cx: 34, cy: 16, rx: 6.5, ry: 4, rot: 32, fill: "var(--ft-ivy-3)" },
  { cx: 12, cy: 28, rx: 8, ry: 5, rot: -38, fill: "var(--ft-ivy-2)" },
  { cx: 25, cy: 25, rx: 7.5, ry: 4.5, rot: 22, fill: "var(--ft-ivy-1)" },
  { cx: 14, cy: 42, rx: 8, ry: 5, rot: -18, fill: "var(--ft-ivy-3)" },
  { cx: 26, cy: 40, rx: 7, ry: 4.2, rot: 28, fill: "var(--ft-ivy-2)" },
  { cx: 16, cy: 56, rx: 7.5, ry: 4.6, rot: -34, fill: "var(--ft-ivy-1)" },
  { cx: 27, cy: 54, rx: 6.5, ry: 4, rot: 20, fill: "var(--ft-ivy-3)" },
  { cx: 18, cy: 70, rx: 7, ry: 4.4, rot: -22, fill: "var(--ft-ivy-2)" },
  { cx: 28, cy: 68, rx: 6, ry: 3.8, rot: 26, fill: "var(--ft-ivy-1)" },
  { cx: 21, cy: 84, rx: 6.5, ry: 4, rot: -12, fill: "var(--ft-ivy-3)" },
] as const;

function PedestalIvy() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 52 96"
      fill="none"
      className="ft-ivy-sway pointer-events-none h-full w-full overflow-visible"
    >
      <path
        d="M 24 8 C 16 26, 28 48, 18 68 C 14 76, 20 84, 22 90"
        stroke="var(--ft-ivy-stem)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      {PEDESTAL_IVY_LEAVES.map((leaf, idx) => (
        <ellipse
          key={idx}
          cx={leaf.cx}
          cy={leaf.cy}
          rx={leaf.rx}
          ry={leaf.ry}
          transform={`rotate(${leaf.rot} ${leaf.cx} ${leaf.cy})`}
          fill={leaf.fill}
        />
      ))}
    </svg>
  );
}

export function SiteFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const [currentYear, setCurrentYear] = useState(2026);
  const [showTopBtn, setShowTopBtn] = useState(false);

  const shouldReduceMotion = Boolean(useReducedMotion());
  const isInView = useInView(footerRef, { once: true, amount: 0.1 });

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowTopBtn(window.scrollY > 800);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const footerMascot = mascotsManifest.footer;

  const mascotBox = useMemo(() => {
    const {
      pedestalPaddingTopCqw,
      visibleHeightCqw,
      overlapBelowLedgeCqw,
      centerXCqw,
    } = FOOTER_MASCOT_SPEC;
    const scaleCqw = visibleHeightCqw / footerMascot.bbox.h;
    const imgWidthCqw = footerMascot.width * scaleCqw;
    const imgHeightCqw = footerMascot.height * scaleCqw;
    const visibleWidthCqw = footerMascot.bbox.w * scaleCqw;
    const bboxCenterXRatio =
      (footerMascot.bbox.x + footerMascot.bbox.w / 2) / footerMascot.width;
    const bboxTopRatio = footerMascot.bbox.y / footerMascot.height;
    const visibleBottomCqw = pedestalPaddingTopCqw + overlapBelowLedgeCqw;
    const visibleTopCqw = visibleBottomCqw - visibleHeightCqw;
    const imgLeftCqw = centerXCqw - bboxCenterXRatio * imgWidthCqw;
    const imgTopCqw = visibleTopCqw - bboxTopRatio * imgHeightCqw;

    return {
      imgLeftCqw: Number(imgLeftCqw.toFixed(2)),
      imgTopCqw: Number(imgTopCqw.toFixed(2)),
      imgWidthCqw: Number(imgWidthCqw.toFixed(2)),
      imgHeightCqw: Number(imgHeightCqw.toFixed(2)),
      visibleWidthCqw: Number(visibleWidthCqw.toFixed(2)),
    };
  }, [footerMascot]);

  return (
    <footer
      ref={footerRef}
      id="site-footer"
      aria-labelledby="footer-heading"
      style={{
        background:
          "linear-gradient(180deg, var(--ft-bg) 0%, var(--ft-bg) 68%, var(--ft-scene-sky-top) 100%)",
      }}
      className="relative isolate overflow-hidden pt-10 text-[var(--ft-ink)] sm:pt-12"
    >
      {/* Foreground container above the sunset scene */}
      <div className="relative z-[2] px-4 sm:px-6">
        <div className="mx-auto flex max-w-[1360px] flex-col gap-11">
          {/* BIG CARD */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            animate={
              isInView || shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }
            }
            transition={{ duration: shouldReduceMotion ? 0 : 0.5, ease: "easeOut" }}
            className="relative rounded-[clamp(32px,3.9vw,58px)] border-[1.5px] border-[var(--ft-border)] bg-[var(--ft-bg)] p-6 md:p-8 lg:p-9 xl:p-10 2xl:p-11 shadow-[0_30px_80px_-40px_var(--ft-shadow)]"
          >
            {/* Clipped soft lilac cloud silhouettes flush with bottom-left & bottom-right corners */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-[inherit]"
            >
              {/* Bottom-left lilac cloud (~200x75) */}
              <svg
                viewBox="0 0 200 75"
                fill="none"
                className="absolute bottom-0 left-0 h-[75px] w-[200px] opacity-80"
              >
                <path
                  d="M0 75 L0 42 C18 42, 30 32, 46 32 C62 32, 74 20, 96 20 C122 20, 140 34, 156 38 C176 42, 192 54, 200 75 Z"
                  fill="var(--ft-cloud)"
                />
              </svg>

              {/* Bottom-right lilac cloud (~170x90) */}
              <svg
                viewBox="0 0 170 90"
                fill="none"
                className="absolute bottom-0 right-0 h-[90px] w-[170px] opacity-80"
              >
                <path
                  d="M170 90 L0 90 C14 68, 36 58, 56 58 C68 38, 92 22, 118 22 C142 22, 160 36, 170 54 Z"
                  fill="var(--ft-cloud)"
                />
              </svg>
            </div>

            <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.5px_1fr] lg:items-stretch lg:gap-x-8 lg:gap-y-9 xl:grid-cols-[minmax(288px,24.5fr)_1.5px_minmax(268px,24.5fr)_1.5px_minmax(0,51fr)] xl:gap-x-3 2xl:gap-x-5">
              {/* 1) BRAND COLUMN (CSS cqw container for exact 3-line heading & paragraph) */}
              <div className="ft-brand-container self-start">
                <div className="w-full">
                  <Link
                    href="/"
                    aria-label="1Grow home"
                    className="inline-flex w-fit rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ft-orange)] focus-visible:ring-offset-2"
                  >
                    <Logo className="text-[var(--ft-ink)] [&>img]:h-11 [&>img]:w-11 [&>span]:text-2xl" />
                  </Link>

                  <h2
                    id="footer-heading"
                    data-ft-brand-heading
                    style={{ fontSize: "clamp(1.625rem, 9.2cqw, 2.4rem)" }}
                    className="mt-7 font-display font-extrabold leading-[1.2] tracking-tight text-[var(--ft-ink)]"
                  >
                    <span className="block min-[480px]:whitespace-nowrap">One Platform for</span>
                    <span className="block min-[480px]:whitespace-nowrap">
                      Training, Rental and
                    </span>
                    <span className="block min-[480px]:whitespace-nowrap">
                      Event{" "}
                      <span className="relative inline-block pb-2.5">
                        Businesses
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 220 18"
                          fill="none"
                          preserveAspectRatio="none"
                          className="pointer-events-none absolute -bottom-0.5 -left-[3%] h-3.5 w-[106%] text-[var(--ft-orange)]"
                        >
                          <path
                            d="M3 10.5C34 4.2 66 14 100 8.2C134 2.6 170 13.5 217 6.5"
                            stroke="currentColor"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    </span>
                  </h2>

                  <p
                    data-ft-brand-para
                    style={{ fontSize: "clamp(0.95rem, 4.9cqw, 1.075rem)" }}
                    className="mt-[18px] font-medium leading-[1.6] text-[var(--ft-body)]"
                  >
                    <span className="xl:block">The intelligent cloud operating</span>{" "}
                    <span className="xl:block">system built for Indian businesses</span>{" "}
                    <span className="xl:block">with support in Tamil, Hindi &amp; English.</span>
                  </p>
                </div>
              </div>

              {/* Divider 1: horizontal below lg, vertical on lg+ */}
              <div
                aria-hidden="true"
                className="h-[1.5px] w-full rounded-full bg-[var(--ft-border)] lg:hidden"
              />
              <div
                aria-hidden="true"
                className="hidden h-[70%] w-[1.5px] self-center rounded-full bg-[var(--ft-border)] lg:block"
              />

              {/* 2) MIDDLE COLUMN: Mascot on Purple Stone Pedestal + Tiles + Ivy */}
              <div className="ft-mascot-container mx-auto -mb-8 w-full max-w-[440px] self-end lg:-mb-9 lg:max-w-none xl:-mb-10 2xl:-mb-11">
                <div
                  style={{ paddingTop: `${FOOTER_MASCOT_SPEC.pedestalPaddingTopCqw}cqw` }}
                  className="relative w-full"
                >
                  {/* Floating Mascot in front of pedestal ledge (z-30), never over tiles */}
                  <motion.div
                    aria-hidden="true"
                    initial={
                      shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }
                    }
                    animate={
                      isInView || shouldReduceMotion
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: 12 }
                    }
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.45,
                      delay: shouldReduceMotion ? 0 : 0.24,
                      ease: "easeOut",
                    }}
                    className="pointer-events-none absolute inset-x-0 top-0 z-30"
                  >
                    <motion.div
                      animate={shouldReduceMotion ? { y: 0 } : { y: [-3, 3] }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : {
                              duration: 2.25,
                              repeat: Infinity,
                              repeatType: "reverse",
                              ease: "easeInOut",
                            }
                      }
                      className="relative w-full"
                    >
                      <div
                        data-footer-mascot
                        style={{
                          left: `${mascotBox.imgLeftCqw}cqw`,
                          top: `${mascotBox.imgTopCqw}cqw`,
                          width: `${mascotBox.imgWidthCqw}cqw`,
                          height: `${mascotBox.imgHeightCqw}cqw`,
                        }}
                        className="absolute"
                      >
                        <Image
                          src={footerMascot.src}
                          width={footerMascot.width}
                          height={footerMascot.height}
                          alt=""
                          aria-hidden="true"
                          sizes="(min-width: 1280px) 420px, (min-width: 768px) 440px, 92vw"
                          className="h-full w-full select-none object-contain"
                        />
                      </div>
                    </motion.div>
                  </motion.div>

                  {/* Stone Pedestal (z-10) + Ivy Cluster (z-20: in front of pedestal/tile corner, behind mascot z-30) */}
                  <div
                    data-footer-panel
                    className="relative z-10 mx-auto w-[96cqw]"
                  >
                    {/* Ivy cluster anchored on left end of ledge */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[-3.5cqw] top-[1cqw] z-20 h-[35cqw] w-[26cqw]"
                    >
                      <PedestalIvy />
                    </div>

                    {/* Ledge (cap): 84cqw wide x 6.5cqw tall, pedestal ledge token + 1px highlight */}
                    <div
                      style={{
                        borderTop: "1px solid var(--ft-ped-ledge-hi)",
                        boxShadow: "0 10px 22px -12px var(--ft-shadow)",
                      }}
                      className="relative z-10 mx-auto h-[6.5cqw] w-[84cqw] rounded-[2cqw] bg-[var(--ft-ped-ledge)]"
                    />

                    {/* Wall below ledge: 84cqw wide, pedestal wall vertical gradient + tiles */}
                    <div
                      style={{
                        backgroundImage:
                          "linear-gradient(180deg, var(--ft-ped-wall-a) 0%, var(--ft-ped-wall-b) 100%)",
                        boxShadow: "inset 0 8px 14px -8px var(--ft-shadow)",
                      }}
                      className="relative z-10 mx-auto w-[84cqw] px-[3.5cqw] pt-[3cqw] pb-[4cqw]"
                    >
                      <div className="grid grid-cols-3 justify-items-center gap-[2.5cqw]">
                        {PANEL_TILES.map((tile, idx) => {
                          const TileIcon = tile.icon;
                          return (
                            <motion.div
                              key={tile.label}
                              initial={
                                shouldReduceMotion
                                  ? { opacity: 1, scale: 1 }
                                  : { opacity: 0, scale: 0.94 }
                              }
                              animate={
                                isInView || shouldReduceMotion
                                  ? { opacity: 1, scale: 1 }
                                  : { opacity: 0, scale: 0.94 }
                              }
                              transition={{
                                duration: shouldReduceMotion ? 0 : 0.35,
                                delay: shouldReduceMotion ? 0 : 0.1 + idx * 0.07,
                                ease: "easeOut",
                              }}
                              className="w-[24cqw]"
                            >
                              <Link
                                href={tile.href}
                                style={{
                                  backgroundImage: tile.bg,
                                  boxShadow:
                                    "inset 0 1px 0 var(--ft-highlight), 0 10px 22px -12px var(--ft-shadow)",
                                }}
                                className="flex h-[24.5cqw] w-full flex-col items-center justify-between rounded-[5.5cqw] pt-[5cqw] pb-[4cqw] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_16px_28px_-12px_var(--ft-shadow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ft-orange)] focus-visible:ring-offset-2"
                              >
                                <TileIcon
                                  style={{ color: tile.iconColor }}
                                  className="size-[max(28px,8.5cqw)] shrink-0"
                                  strokeWidth={1.85}
                                  aria-hidden="true"
                                />
                                <span
                                  style={{ color: tile.labelColor }}
                                  className="text-center text-[max(13px,4.3cqw)] font-extrabold leading-none tracking-tight"
                                >
                                  {tile.label}
                                </span>
                              </Link>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Base step: 96cqw wide x 9cqw tall, pedestal base token, flush with card bottom edge */}
                    <div
                      style={{
                        boxShadow: "0 12px 26px -10px var(--ft-shadow)",
                      }}
                      className="relative z-10 h-[9cqw] w-full rounded-t-[2.2cqw] bg-[var(--ft-ped-base)]"
                    />
                  </div>
                </div>
              </div>

              {/* Divider 2: horizontal below xl (768–1279), vertical at xl (>=1280) */}
              <div
                aria-hidden="true"
                className="h-[1.5px] w-full rounded-full bg-[var(--ft-border)] lg:col-span-3 xl:hidden"
              />
              <div
                aria-hidden="true"
                className="hidden h-[70%] w-[1.5px] self-center rounded-full bg-[var(--ft-border)] xl:block"
              />

              {/* 3) LINKS (right: 2 cols <1024, 4 equal-spaced cols >=1024) */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 self-start sm:gap-x-6 lg:col-span-3 lg:grid-cols-[repeat(4,max-content)] lg:justify-between xl:col-span-1 xl:pr-2">
                {FOOTER_COLUMNS.map((col) => (
                  <nav key={col.title} aria-label={col.title}>
                    <h3 className="text-[20px] font-extrabold leading-tight text-[var(--ft-ink)] 2xl:text-[22px]">
                      {col.title}
                    </h3>
                    <div
                      aria-hidden="true"
                      style={{ backgroundColor: col.barToken }}
                      className="mt-[10px] mb-[26px] h-1 w-[42px] rounded-full"
                    />
                    <ul className="flex flex-col gap-5">
                      {col.links.map((item) => (
                        <li key={item.label}>
                          <Link
                            href={item.href}
                            className="inline-block rounded-xs text-[16px] font-medium leading-6 text-[var(--ft-ink)] transition-all duration-150 hover:translate-x-0.5 hover:text-[var(--ft-orange)] focus-visible:text-[var(--ft-orange)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ft-orange)] focus-visible:ring-offset-[3px] lg:whitespace-nowrap xl:text-[15px] 2xl:text-[16px]"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                ))}
              </div>
            </div>
          </motion.div>

          {/* BOTTOM BAR */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
            animate={
              isInView || shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.5,
              delay: shouldReduceMotion ? 0 : 0.12,
              ease: "easeOut",
            }}
            className="flex flex-col items-center gap-5 rounded-[32px] border-[1.5px] border-[var(--ft-border)] bg-[var(--ft-bg)] px-5 py-6 shadow-[0_20px_50px_-28px_var(--ft-shadow)] lg:h-[66px] lg:flex-row lg:gap-0 lg:rounded-full lg:px-7 lg:py-0 xl:px-10"
          >
            {/* Left: Copyright + Status */}
            <div className="flex flex-col items-center gap-4 sm:flex-row lg:gap-4 xl:gap-6">
              <p className="whitespace-nowrap text-center text-[16px] font-medium text-[var(--ft-ink)] xl:text-[18px]">
                &copy; {currentYear} 1Grow. All rights reserved.
              </p>

              <div
                aria-hidden="true"
                className="hidden h-8 w-[1.5px] rounded-full bg-[var(--ft-border)] sm:block"
              />

              <div role="status" className="flex items-center gap-3">
                <span aria-hidden="true" className="relative flex size-3.5 shrink-0">
                  <span className="ft-status-ring absolute inline-flex h-full w-full rounded-full bg-[var(--ft-status-ring)]" />
                  <span className="relative inline-flex size-3.5 rounded-full bg-[var(--ft-status)]" />
                </span>
                <span className="whitespace-nowrap text-[16px] font-extrabold text-[var(--ft-ink)] xl:text-[18px]">
                  All systems operational
                </span>
              </div>
            </div>

            {/* Right: Coloured Social Buttons */}
            <div className="flex items-center gap-4 lg:ml-auto lg:gap-4 xl:gap-6">
              <div
                aria-hidden="true"
                className="hidden h-8 w-[1.5px] rounded-full bg-[var(--ft-border)] lg:block"
              />

              <div className="flex items-center justify-center gap-3 sm:gap-4">
                {SOCIAL_LINKS.map((social) => {
                  const SocialIcon = social.icon;
                  return (
                    <a
                      key={social.label}
                      href={social.href}
                      aria-label={social.label}
                      target={social.external ? "_blank" : undefined}
                      rel={social.external ? "noopener noreferrer" : undefined}
                      className={`grid size-12 place-items-center rounded-full border border-[var(--ft-border)] bg-[var(--ft-white)] shadow-[0_10px_24px_-12px_var(--ft-shadow)] transition-all duration-150 hover:-translate-y-[3px] hover:border-[var(--ft-orange-ring)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ft-orange)] focus-visible:ring-offset-2 sm:size-[52px] ${social.colorClass}`}
                    >
                      <SocialIcon className="size-6" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Sunset City Skyline Scene (24px below bar, flush with page bottom, z-0) */}
      <div className="relative z-0 mt-6">
        <FooterScene />
      </div>

      {/* Floating Back to Top Button */}
      {showTopBtn && (
        <button
          type="button"
          onClick={scrollToTop}
          aria-label="Scroll back to top of page"
          className="fixed bottom-6 right-6 z-40 grid size-11 cursor-pointer place-items-center rounded-full border border-[var(--ft-border)] bg-[var(--ft-white)] text-[var(--ft-ink)] shadow-[0_12px_28px_-10px_var(--ft-shadow)] transition-all duration-200 hover:scale-105 hover:border-[var(--ft-orange)] hover:bg-[var(--ft-orange)] hover:text-[var(--ft-white)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ft-orange)]"
        >
          <ArrowUp className="size-5" aria-hidden="true" />
        </button>
      )}
    </footer>
  );
}
