"use client";

import { useEffect, useId, useMemo, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useInView, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUp,
  CalendarDays,
  Globe,
  GraduationCap,
  Layers,
  Mail,
  MessageCircle,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { siteConfig } from "@/lib/seo-config";
import mascotsManifest from "@/public/assert/mascots.manifest.json";
import "./footer/site-footer.css";

interface FooterLinkItem {
  label: string;
  href: string;
  isPlaceholder?: boolean;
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
      { label: "For Institutions", href: "/solutions" },
      { label: "Integrations", href: "#", isPlaceholder: true },
    ],
  },
  {
    title: "Company",
    barToken: "var(--ft-bar-company)",
    links: [
      { label: "About 1Grow", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "Customers", href: "#", isPlaceholder: true },
      { label: "Careers", href: "#", isPlaceholder: true },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Resources",
    barToken: "var(--ft-bar-resources)",
    links: [
      { label: "Documentation", href: "#", isPlaceholder: true },
      { label: "Tutorials", href: "/tutorials" },
      { label: "Help Center", href: "/contact" },
      { label: "Community", href: "/community-guidelines" },
      { label: "Status", href: "#", isPlaceholder: true },
    ],
  },
  {
    title: "Legal",
    barToken: "var(--ft-bar-legal)",
    links: [
      { label: "Privacy Policy", href: "/privacy-policy" },
      { label: "Terms & Conditions", href: "/terms-and-conditions" },
      { label: "Refund Policy", href: "/refund-policy" },
      { label: "Security", href: "#", isPlaceholder: true },
      { label: "Cookies", href: "/cookie-policy" },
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

function XBrandIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-6" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInBrandIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-6" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93zM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37z" />
    </svg>
  );
}

function YouTubeBrandIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-6" aria-hidden="true">
      <path d="M21.582 7.186a2.506 2.506 0 0 0-1.768-1.768C18.254 5 12 5 12 5s-6.254 0-7.814.418A2.506 2.506 0 0 0 2.418 7.186C2 8.746 2 12 2 12s0 3.254.418 4.814a2.506 2.506 0 0 0 1.768 1.768C5.746 19 12 19 12 19s6.254 0 7.814-.418a2.506 2.506 0 0 0 1.768-1.768C22 15.254 22 12 22 12s0-3.254-.418-4.814M10 15.464V8.536L16 12z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  { label: "Website", href: "/", icon: Globe, external: false },
  {
    label: "Chat",
    href: "https://wa.me/919566372450",
    icon: MessageCircle,
    external: true,
  },
  {
    label: "X",
    href: siteConfig.social.twitter,
    icon: XBrandIcon,
    external: true,
  },
  {
    label: "LinkedIn",
    href: siteConfig.social.linkedin,
    icon: LinkedInBrandIcon,
    external: true,
  },
  {
    label: "YouTube",
    href: siteConfig.social.youtube,
    icon: YouTubeBrandIcon,
    external: true,
  },
] as const;

const FOOTER_MASCOT_SPEC = {
  panelPaddingTopCqw: 54,
  visibleHeightCqw: 56,
  overlapBelowLipCqw: 2.9,
  centerXCqw: 51,
} as const;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Controlled subscription stub used until a dedicated newsletter endpoint exists.
 */
async function handleSubscribe(email: string): Promise<{ ok: true; email: string }> {
  await new Promise((resolve) => window.setTimeout(resolve, 350));
  return { ok: true, email };
}

export function SiteFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const emailInputId = useId();

  const [currentYear, setCurrentYear] = useState(2026);
  const [showTopBtn, setShowTopBtn] = useState(false);

  const [email, setEmail] = useState("");
  const [subState, setSubState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [subMessage, setSubMessage] = useState("");

  const shouldReduceMotion = Boolean(useReducedMotion());
  const isInView = useInView(footerRef, { once: true, amount: 0.12 });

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
    const { panelPaddingTopCqw, visibleHeightCqw, overlapBelowLipCqw, centerXCqw } =
      FOOTER_MASCOT_SPEC;
    const scaleCqw = visibleHeightCqw / footerMascot.bbox.h;
    const imgWidthCqw = footerMascot.width * scaleCqw;
    const imgHeightCqw = footerMascot.height * scaleCqw;
    const visibleWidthCqw = footerMascot.bbox.w * scaleCqw;
    const bboxCenterXRatio =
      (footerMascot.bbox.x + footerMascot.bbox.w / 2) / footerMascot.width;
    const bboxTopRatio = footerMascot.bbox.y / footerMascot.height;
    const visibleBottomCqw = panelPaddingTopCqw + overlapBelowLipCqw;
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

  const onSubscribeSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setSubState("error");
      setSubMessage("Please enter a valid email address.");
      return;
    }

    setSubState("loading");
    setSubMessage("");
    try {
      await handleSubscribe(trimmed);
      setSubState("success");
      setSubMessage("Thanks! We'll keep you posted on 1Grow updates.");
      setEmail("");
    } catch {
      setSubState("error");
      setSubMessage("Could not subscribe right now. Please try again.");
    }
  };

  return (
    <footer
      ref={footerRef}
      id="site-footer"
      aria-labelledby="footer-heading"
      className="relative isolate overflow-hidden bg-[var(--ft-bg)] px-4 pt-16 pb-24 text-[var(--ft-ink)] sm:px-6 sm:pb-28"
    >
      {/* Decorative soft lavender circles (clipped by footer overflow-hidden) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-[22vw] -top-[22vw] size-[44vw] rounded-full bg-[var(--ft-bg-deep)] opacity-60" />
        <div className="absolute -bottom-[18vw] -right-[16vw] size-[48vw] rounded-full bg-[var(--ft-bg-deep)] opacity-55" />
        <div className="absolute -bottom-[11vw] -right-[9vw] size-[34vw] rounded-full bg-[var(--ft-bg-blob-inner)]" />
      </div>

      {/* Centered Footer Stack: Big Card + Bottom Bar */}
      <div className="mx-auto flex max-w-[1360px] flex-col gap-11">
        {/* BIG CARD */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          animate={isInView || shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.5, ease: "easeOut" }}
          className="rounded-[clamp(32px,3.9vw,56px)] border-[1.5px] border-[var(--ft-border)] bg-[var(--ft-bg)] p-[clamp(24px,3.05vw,44px)] shadow-[0_30px_80px_-40px_var(--ft-shadow)]"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.5px_1fr] lg:items-stretch lg:gap-x-8 lg:gap-y-9 xl:grid-cols-[minmax(0,24.5fr)_1.5px_minmax(0,26fr)_1.5px_minmax(0,49.5fr)] xl:gap-x-4 2xl:gap-x-5">
            {/* 1) BRAND COLUMN */}
            <div className="self-start">
              <Link
                href="/"
                aria-label="1Grow home"
                className="inline-flex w-fit rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ft-orange)] focus-visible:ring-offset-2"
              >
                <Logo className="text-[var(--ft-ink)] [&>img]:h-11 [&>img]:w-11 [&>span]:text-2xl" />
              </Link>

              <h2
                id="footer-heading"
                style={{ fontSize: "clamp(1.75rem, 2.05vw, 2.5rem)" }}
                className="mt-6 font-display font-extrabold leading-[1.1] tracking-tight text-[var(--ft-ink)]"
              >
                <span className="block">One Platform for</span>
                <span className="block">Training, Rental and</span>
                <span className="block">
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

              <p className="mt-[22px] max-w-[24rem] text-[18px] font-medium leading-[1.5] text-[var(--ft-body)]">
                The intelligent cloud operating system built for Indian
                businesses with support in Tamil, Hindi &amp; English.
              </p>

              {/* Newsletter Email Form */}
              <form
                onSubmit={onSubscribeSubmit}
                noValidate
                className="mt-7"
              >
                <label htmlFor={emailInputId} className="sr-only">
                  Email address for product updates
                </label>
                <div className="flex flex-col gap-[10px] min-[380px]:flex-row">
                  <div className="flex h-[52px] flex-1 items-center gap-2.5 rounded-[18px] border border-transparent bg-[var(--ft-white)] px-3.5 shadow-[0_12px_30px_-14px_var(--ft-shadow)] transition-shadow focus-within:border-[var(--ft-border)] focus-within:ring-2 focus-within:ring-[var(--ft-orange)] 2xl:gap-3 2xl:px-[18px]">
                    <Mail
                      className="size-[20px] shrink-0 text-[var(--ft-orange)] 2xl:size-[22px]"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <input
                      id={emailInputId}
                      type="email"
                      autoComplete="email"
                      placeholder="your@email.com"
                      value={email}
                      disabled={subState === "loading"}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (subState !== "idle") {
                          setSubState("idle");
                          setSubMessage("");
                        }
                      }}
                      className="w-full min-w-0 bg-transparent text-[15px] font-medium text-[var(--ft-ink)] placeholder:text-[var(--ft-ink-placeholder)] focus:outline-none disabled:opacity-60 2xl:text-[17px]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={subState === "loading"}
                    aria-label="Subscribe"
                    className="group/sub grid h-[52px] w-full shrink-0 cursor-pointer place-items-center rounded-[14px] bg-[var(--ft-orange)] text-[var(--ft-white)] shadow-[0_14px_28px_-10px_var(--ft-orange-shadow)] transition-colors hover:bg-[var(--ft-orange-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ft-orange)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65 min-[380px]:w-14 2xl:w-16"
                  >
                    <ArrowRight
                      className="size-[26px] transition-transform duration-150 group-hover/sub:translate-x-[3px]"
                      strokeWidth={2.2}
                      aria-hidden="true"
                    />
                  </button>
                </div>

                {subMessage && (
                  <p
                    role="status"
                    aria-live="polite"
                    className={
                      subState === "error"
                        ? "mt-2.5 text-sm font-semibold text-[var(--ft-orange-hover)]"
                        : "mt-2.5 text-sm font-semibold text-[var(--ft-ink)]"
                    }
                  >
                    {subMessage}
                  </p>
                )}
              </form>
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

            {/* 2) MASCOT PANEL (middle) — container-type wrapper outside pt-[54cqw] child */}
            <div className="ft-mascot-container mx-auto w-full max-w-[440px] self-start lg:max-w-none">
              <div
                style={{ paddingTop: `${FOOTER_MASCOT_SPEC.panelPaddingTopCqw}cqw` }}
                className="relative w-full"
              >
                {/* Floating Mascot positioned by visible bbox above the glass panel */}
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
                  className="pointer-events-none absolute inset-x-0 top-0 z-20"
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

                {/* Glass Panel with 3 Module Tiles */}
                <div
                  data-footer-panel
                  style={{
                    backgroundImage:
                      "linear-gradient(180deg, var(--ft-glass-top) 0%, var(--ft-glass-bottom) 100%)",
                    boxShadow: "0 24px 50px -24px var(--ft-shadow)",
                  }}
                  className="relative z-10 h-[41cqw] w-full rounded-[9cqw] border-[1.5px] border-[var(--ft-border)] bg-[var(--ft-bg)] px-[4cqw] pt-[5.5cqw] pb-[5.2cqw]"
                >
                  <div className="grid grid-cols-3 gap-[3.8cqw]">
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
                        >
                          <Link
                            href={tile.href}
                            style={{
                              backgroundImage: tile.bg,
                              boxShadow:
                                "inset 0 1px 0 var(--ft-highlight), 0 12px 24px -14px var(--ft-shadow)",
                            }}
                            className="group/tile flex h-[30.5cqw] flex-col items-center justify-between rounded-[6.2cqw] pt-[6cqw] pb-[4cqw] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_18px_32px_-14px_var(--ft-shadow)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ft-orange)] focus-visible:ring-offset-2"
                          >
                            <TileIcon
                              style={{ color: tile.iconColor }}
                              className="size-[max(36px,11.5cqw)] shrink-0"
                              strokeWidth={1.85}
                              aria-hidden="true"
                            />
                            <span
                              style={{ color: tile.labelColor }}
                              className="text-center text-[max(14px,5.2cqw)] font-extrabold leading-none tracking-tight"
                            >
                              {tile.label}
                            </span>
                          </Link>
                        </motion.div>
                      );
                    })}
                  </div>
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
                        {item.isPlaceholder ? (
                          <a
                            href={item.href}
                            className="inline-block rounded-xs text-[16px] font-medium leading-6 text-[var(--ft-ink)] transition-all duration-150 hover:translate-x-0.5 hover:text-[var(--ft-orange)] focus-visible:text-[var(--ft-orange)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ft-orange)] focus-visible:ring-offset-[3px] lg:whitespace-nowrap xl:text-[15.5px] 2xl:text-[16.5px]"
                          >
                            {item.label}
                          </a>
                        ) : (
                          <Link
                            href={item.href}
                            className="inline-block rounded-xs text-[16px] font-medium leading-6 text-[var(--ft-ink)] transition-all duration-150 hover:translate-x-0.5 hover:text-[var(--ft-orange)] focus-visible:text-[var(--ft-orange)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ft-orange)] focus-visible:ring-offset-[3px] lg:whitespace-nowrap xl:text-[15.5px] 2xl:text-[16.5px]"
                          >
                            {item.label}
                          </Link>
                        )}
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
          animate={isInView || shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.5,
            delay: shouldReduceMotion ? 0 : 0.12,
            ease: "easeOut",
          }}
          className="flex flex-col items-center gap-5 rounded-[32px] border-[1.5px] border-[var(--ft-border)] bg-[var(--ft-bg)] px-5 py-6 shadow-[0_20px_50px_-28px_var(--ft-shadow)] lg:h-[75px] lg:flex-row lg:gap-0 lg:rounded-full lg:px-7 lg:py-0 xl:px-10"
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

          {/* Right: Social Buttons */}
          <div className="flex items-center gap-4 lg:ml-auto lg:gap-4 xl:gap-6">
            <div
              aria-hidden="true"
              className="hidden h-8 w-[1.5px] rounded-full bg-[var(--ft-border)] lg:block"
            />

            <div className="flex items-center justify-center gap-2.5 sm:gap-4 lg:gap-2.5 xl:gap-4">
              {SOCIAL_LINKS.map((social) => {
                const SocialIcon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    target={social.external ? "_blank" : undefined}
                    rel={social.external ? "noopener noreferrer" : undefined}
                    className="grid size-11 place-items-center rounded-full border border-[var(--ft-border)] bg-[var(--ft-white)] text-[var(--ft-ink)] shadow-[0_10px_24px_-12px_var(--ft-shadow)] transition-all duration-150 hover:-translate-y-[3px] hover:border-[var(--ft-orange-ring)] hover:text-[var(--ft-orange)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ft-orange)] focus-visible:ring-offset-2 sm:size-[52px] lg:size-11 xl:size-[52px]"
                  >
                    <SocialIcon className="size-6" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Floating Back to Top Button (never overlaps socials due to pb-24/28 >= 6rem) */}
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
