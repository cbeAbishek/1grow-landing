"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { ArrowRight, Tag } from "lucide-react";
import { personaPlans } from "@/data/pricing";
import { cn } from "@/lib/utils";
import { preloadMascotMedia } from "./PersonaPlayer";
import {
  PlanConnector,
  type ConnectorAnchorMetrics,
} from "./PlanConnector";
import { PlanPopover } from "./PlanPopover";
import { PlanSheet } from "./PlanSheet";
import { WalletCard } from "./WalletCard";
import {
  PRICING_WALLETS_COPY,
  PRICING_WALLETS_ROUTES,
  PRICING_WALLET_CONFIG,
  WALLET_PLAN_META,
  type WalletPlanId,
} from "./pricingWalletConfig";
import { usePlanSelection } from "./usePlanSelection";
import "./pricing-wallets.css";

interface PricingWalletsSectionProps {
  className?: string;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const textVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      delay,
      ease: PRICING_WALLET_CONFIG.entrance.ease,
    },
  }),
};

const reducedTextVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2, ease: "easeOut" },
  },
};

export function PricingWalletsSection({
  className,
}: PricingWalletsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const textColRef = useRef<HTMLDivElement>(null);
  const walletRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const pathname = usePathname();

  const shouldReduceMotion = Boolean(useReducedMotion());
  const isInView = useInView(stageRef, {
    once: true,
    amount: PRICING_WALLET_CONFIG.entrance.viewportAmount,
  });

  // Single source of truth for which plan is open/active
  const { openPlanId, open, close } = usePlanSelection(null);
  const [openedByUser, setOpenedByUser] = useState(false);
  const [connectorState, setConnectorState] = useState<{
    planId: string;
    metrics: ConnectorAnchorMetrics;
  } | null>(null);
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean | null>(
    null
  );

  const lastTriggerPlanRef = useRef<string | null>(null);
  const prevPathnameRef = useRef(pathname);

  const handleAnchorMetrics = useCallback(
    (planId: string, metrics: ConnectorAnchorMetrics | null) => {
      setConnectorState((prev) => {
        if (!metrics) {
          return prev?.planId === planId ? null : prev;
        }
        return { planId, metrics };
      });
    },
    []
  );

  // Guard: close active plan on route change
  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname;
      close();
      setConnectorState(null);
    }
  }, [close, pathname]);

  // Preload mascot media when section first enters viewport
  useEffect(() => {
    if (!isInView) return;
    for (const plan of personaPlans) {
      const key: WalletPlanId =
        plan.id === "business" || plan.id === "complete" ? plan.id : "solo";
      preloadMascotMedia(WALLET_PLAN_META[key].mascot);
    }
  }, [isInView]);

  // Desktop (>= lg / 1024px) uses anchored PlanPopover + PlanConnector; < lg uses PlanSheet
  useIsomorphicLayoutEffect(() => {
    const updateViewport = () => {
      setIsDesktopViewport(window.innerWidth >= PRICING_WALLET_CONFIG.breakpoints.lg);
    };

    updateViewport();
    window.addEventListener("resize", updateViewport);
    window.addEventListener("orientationchange", updateViewport);
    return () => {
      window.removeEventListener("resize", updateViewport);
      window.removeEventListener("orientationchange", updateViewport);
    };
  }, []);

  const handleClose = useCallback(
    (returnFocus = false) => {
      close();
      setConnectorState(null);

      if (returnFocus && lastTriggerPlanRef.current) {
        const triggerEl = walletRefs.current[lastTriggerPlanRef.current];
        window.requestAnimationFrame(() => {
          triggerEl?.focus({ preventScroll: true });
        });
      }
    },
    [close]
  );

  const handleSelectWallet = useCallback(
    (planId: string) => {
      if (openPlanId === planId) {
        close();
        setConnectorState(null);
        return;
      }

      lastTriggerPlanRef.current = planId;
      setOpenedByUser(true);
      open(planId);
    },
    [close, open, openPlanId]
  );

  const activePlan =
    personaPlans.find((plan) => plan.id === openPlanId) ?? null;
  const activeKey: WalletPlanId | null = activePlan
    ? activePlan.id === "business" || activePlan.id === "complete"
      ? activePlan.id
      : "solo"
    : null;
  const activeAccentHex = activeKey
    ? WALLET_PLAN_META[activeKey].accentHex
    : "#FF5A1F";
  const activePopoverId = activePlan
    ? `pricing-plan-dialog-${activePlan.id}`
    : "pricing-plan-dialog";

  const activeTextVariants = shouldReduceMotion
    ? reducedTextVariants
    : textVariants;

  return (
    <section
      ref={sectionRef}
      id="pricing"
      aria-labelledby="pricing-wallets-heading"
      style={{
        background: "linear-gradient(180deg, #FFF1EC 0%, #FFFFFF 100%)",
      }}
      className={cn(
        "relative isolate scroll-mt-28 overflow-hidden pt-24 pb-20 lg:pt-28 lg:pb-28",
        className
      )}
    >
      {/* Decorative soft blobs & bottom-left wave */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -right-24 -top-24 size-[420px] rounded-full bg-[#E4D9FF]/50 blur-3xl sm:size-[520px]" />
        <div className="absolute -right-20 bottom-10 size-[400px] rounded-full bg-[#FFD9C7]/50 blur-3xl sm:size-[480px]" />
        <svg
          viewBox="0 0 640 320"
          fill="none"
          className="absolute -bottom-8 -left-20 h-[220px] w-[460px] opacity-60 sm:h-[280px] sm:w-[600px]"
        >
          <path
            d="M-40 180C70 90 180 60 310 120C440 180 540 150 620 260L620 340L-40 340Z"
            fill="#FFE4D6"
          />
        </svg>
      </div>

      {/* Stage container (max-w-1280px, full-width 3 wallet columns on desktop) */}
      <div
        ref={stageRef}
        className="pricing-wallets-stage relative mx-auto max-w-[1280px] px-6"
      >
        {/* Decorative dotted zigzag connector on desktop >= lg */}
        {isDesktopViewport === true && (
          <AnimatePresence>
            {activePlan && connectorState?.planId === activePlan.id && (
              <PlanConnector
                key={`connector-${activePlan.id}`}
                metrics={connectorState.metrics}
                accentHex={activeAccentHex}
                shouldReduceMotion={shouldReduceMotion}
              />
            )}
          </AnimatePresence>
        )}

        {/* TOP ZONE: Left text column (zero height shift when popup opens) */}
        <div className="relative z-20">
          <motion.div
            ref={textColRef}
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: true,
              amount: PRICING_WALLET_CONFIG.entrance.viewportAmount,
            }}
            className="w-full max-w-2xl lg:w-[38%] lg:max-w-[410px]"
          >
            {/* 1. Pill badge */}
            <motion.div custom={0} variants={activeTextVariants}>
              <span className="inline-flex items-center gap-2 rounded-full bg-[#FFE9DC] px-4 py-2 text-sm font-semibold text-[#0F172A]">
                <Tag
                  className="size-4 text-[#FF5A1F]"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>{PRICING_WALLETS_COPY.badge}</span>
              </span>
            </motion.div>

            {/* 2. Two-line H2 (page already has an h1) */}
            <motion.h2
              id="pricing-wallets-heading"
              custom={PRICING_WALLET_CONFIG.entrance.textStaggerSec}
              variants={activeTextVariants}
              style={{ fontSize: "clamp(2.25rem, 3.5vw, 3.25rem)" }}
              className="mt-5 font-display font-extrabold leading-[1.05] tracking-tight text-[#0F172A]"
            >
              <span className="block">{PRICING_WALLETS_COPY.headlineLine1}</span>
              <span className="block">
                {PRICING_WALLETS_COPY.headlineAccentPrefix}{" "}
                <span className="relative inline-block pb-2.5 text-[#FF5A1F]">
                  {PRICING_WALLETS_COPY.headlineAccentWord}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 220 18"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-0.5 left-0 h-3.5 w-full text-[#FF5A1F]"
                  >
                    <motion.path
                      d="M3 10.5C34 4.2 66 14 100 8.2C134 2.6 170 13.5 217 6.5"
                      stroke="currentColor"
                      strokeWidth="4"
                      strokeLinecap="round"
                      initial={
                        shouldReduceMotion
                          ? { pathLength: 1 }
                          : { pathLength: 0 }
                      }
                      whileInView={{ pathLength: 1 }}
                      viewport={{
                        once: true,
                        amount: PRICING_WALLET_CONFIG.entrance.viewportAmount,
                      }}
                      transition={
                        shouldReduceMotion
                          ? { duration: 0 }
                          : {
                              duration:
                                PRICING_WALLET_CONFIG.entrance
                                  .underlineDurationSec,
                              delay:
                                PRICING_WALLET_CONFIG.entrance
                                  .underlineDelaySec,
                              ease: PRICING_WALLET_CONFIG.entrance.ease,
                            }
                      }
                    />
                  </svg>
                </span>
              </span>
            </motion.h2>

            {/* 3. Paragraph */}
            <motion.p
              custom={PRICING_WALLET_CONFIG.entrance.textStaggerSec * 2}
              variants={activeTextVariants}
              className="mt-5 max-w-[30rem] text-xl font-medium leading-relaxed text-[#475569]"
            >
              {PRICING_WALLETS_COPY.description}
            </motion.p>

            {/* 4. Outline Compare Plans CTA */}
            <motion.div
              custom={PRICING_WALLET_CONFIG.entrance.textStaggerSec * 3}
              variants={activeTextVariants}
              className="mt-7"
            >
              <Link
                href={PRICING_WALLETS_ROUTES.comparePlans}
                className="group/compare inline-flex h-14 w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#FF5A1F] bg-white px-8 text-base font-bold text-[#FF5A1F] transition-colors hover:bg-[#FFF1EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 md:w-auto"
              >
                <span>{PRICING_WALLETS_COPY.comparePlansCta}</span>
                <ArrowRight
                  className="size-4.5 transition-transform duration-200 group-hover/compare:translate-x-[3px]"
                  aria-hidden="true"
                />
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Desktop (>= lg) Anchored Popover */}
        {isDesktopViewport === true && (
          <AnimatePresence>
            {activePlan && (
              <PlanPopover
                key={activePlan.id}
                plan={activePlan}
                popoverId={activePopoverId}
                stageRef={stageRef}
                textColRef={textColRef}
                walletEl={walletRefs.current[activePlan.id] ?? null}
                openedByUser={openedByUser}
                shouldReduceMotion={shouldReduceMotion}
                onAnchorMetrics={handleAnchorMetrics}
                onClose={handleClose}
              />
            )}
          </AnimatePresence>
        )}

        {/* BOTTOM ZONE: 3 equal wallets on >= lg (Solo/Business/Scale); 1 column < lg (Business/Solo/Scale) */}
        <div className="relative z-20 mt-10 grid grid-cols-1 items-end gap-8 lg:mt-52 lg:grid-cols-3 lg:gap-5 xl:gap-6">
          {personaPlans.map((plan, index) => {
            const mobileOrderClass =
              plan.id === "business"
                ? "order-1 lg:order-none"
                : plan.id === "solo"
                  ? "order-2 lg:order-none"
                  : "order-3 lg:order-none";

            const isWalletActive = openPlanId === plan.id;

            return (
              <WalletCard
                key={plan.id}
                ref={(el) => {
                  walletRefs.current[plan.id] = el;
                }}
                plan={plan}
                index={index}
                isActive={isWalletActive}
                popoverId={activePopoverId}
                isInView={isInView}
                shouldReduceMotion={shouldReduceMotion}
                onSelect={handleSelectWallet}
                mobileOrderClass={mobileOrderClass}
              />
            );
          })}
        </div>
      </div>

      {/* Mobile / Tablet (< lg) Bottom Sheet (no connector) */}
      {isDesktopViewport === false && (
        <AnimatePresence mode="wait">
          {activePlan && (
            <PlanSheet
              key={activePlan.id}
              plan={activePlan}
              sheetId={activePopoverId}
              shouldReduceMotion={shouldReduceMotion}
              onClose={handleClose}
            />
          )}
        </AnimatePresence>
      )}
    </section>
  );
}
