"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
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
import { PlanPopover } from "./PlanPopover";
import { PlanSheet } from "./PlanSheet";
import { WalletCard } from "./WalletCard";
import {
  PRICING_WALLETS_COPY,
  PRICING_WALLETS_ROUTES,
  PRICING_WALLET_CONFIG,
} from "./pricingWalletConfig";
import { usePlanSelection } from "./usePlanSelection";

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

  const shouldReduceMotion = Boolean(useReducedMotion());
  const isInView = useInView(stageRef, {
    once: true,
    amount: PRICING_WALLET_CONFIG.entrance.viewportAmount,
  });
  const isSectionVisible = useInView(sectionRef, {
    once: false,
    amount: 0.05,
  });

  const { openPlanId, open, close } = usePlanSelection(null);
  const [jumpingPlanId, setJumpingPlanId] = useState<string | null>(null);
  const [openedByUser, setOpenedByUser] = useState(false);
  const [viewportMode, setViewportMode] = useState<
    "mobile" | "tablet" | "desktop" | null
  >(null);

  const lastTriggerPlanRef = useRef<string | null>(null);
  const actionTimersRef = useRef<number[]>([]);

  const clearActionTimers = useCallback(() => {
    for (const id of actionTimersRef.current) window.clearTimeout(id);
    actionTimersRef.current = [];
  }, []);

  useEffect(() => clearActionTimers, [clearActionTimers]);

  // Measure viewport mode post-mount (zero SSR window access)
  useIsomorphicLayoutEffect(() => {
    const updateViewport = () => {
      const w = window.innerWidth;
      if (w >= PRICING_WALLET_CONFIG.breakpoints.lg) {
        setViewportMode("desktop");
      } else if (w >= PRICING_WALLET_CONFIG.breakpoints.md) {
        setViewportMode("tablet");
      } else {
        setViewportMode("mobile");
      }
    };

    updateViewport();
    window.addEventListener("resize", updateViewport);
    window.addEventListener("orientationchange", updateViewport);
    return () => {
      window.removeEventListener("resize", updateViewport);
      window.removeEventListener("orientationchange", updateViewport);
    };
  }, []);

  const isDesktopOrTablet =
    viewportMode === "desktop" || viewportMode === "tablet";

  const handleClose = useCallback(
    (returnFocus = false) => {
      clearActionTimers();
      setJumpingPlanId(null);
      close();

      if (returnFocus && lastTriggerPlanRef.current) {
        const triggerEl = walletRefs.current[lastTriggerPlanRef.current];
        window.requestAnimationFrame(() => {
          triggerEl?.focus({ preventScroll: true });
        });
      }
    },
    [clearActionTimers, close]
  );

  const handleSelectWallet = useCallback(
    (planId: string) => {
      clearActionTimers();

      // Toggle off if this wallet's popup or jump is currently active
      if (openPlanId === planId || jumpingPlanId === planId) {
        setJumpingPlanId(null);
        close();
        return;
      }

      lastTriggerPlanRef.current = planId;
      setOpenedByUser(true);

      if (shouldReduceMotion) {
        setJumpingPlanId(planId);
        open(planId);
        return;
      }

      const startJumpAndOpen = () => {
        setJumpingPlanId(planId);
        const openTimer = window.setTimeout(() => {
          open(planId);
        }, PRICING_WALLET_CONFIG.jump.popoverOpenDelayMs);
        actionTimersRef.current.push(openTimer);
      };

      if (openPlanId || jumpingPlanId) {
        // Exit current popup while its inner card drops back, then jump the new one
        close();
        setJumpingPlanId(null);
        const switchTimer = window.setTimeout(() => {
          startJumpAndOpen();
        }, PRICING_WALLET_CONFIG.jump.switchDelayMs);
        actionTimersRef.current.push(switchTimer);
      } else {
        startJumpAndOpen();
      }
    },
    [clearActionTimers, close, jumpingPlanId, open, openPlanId, shouldReduceMotion]
  );

  const activePlan =
    personaPlans.find((plan) => plan.id === openPlanId) ?? null;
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

      {/* Stage container (max-w ~1440px, side padding keeps outer personas inside viewport) */}
      <div
        ref={stageRef}
        className="relative mx-auto max-w-[1440px] px-4 sm:px-6 md:px-14 lg:px-[100px] xl:px-[132px] 2xl:px-[140px]"
      >
        {/* TOP ZONE: Text column on the left + reserved popover area on the right */}
        <div className="relative md:min-h-[340px] lg:min-h-[450px]">
          <motion.div
            ref={textColRef}
            initial="hidden"
            whileInView="visible"
            viewport={{
              once: true,
              amount: PRICING_WALLET_CONFIG.entrance.viewportAmount,
            }}
            className="w-full max-w-2xl lg:w-[36%] lg:max-w-[400px]"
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

          {/* Reserve vertical clearance on md tablet above the wallet row for popover */}
          <div
            aria-hidden="true"
            className="hidden md:block md:h-[340px] lg:hidden"
          />
        </div>

        {/* Desktop / Tablet Anchored Popover (renders only on click) */}
        {isDesktopOrTablet && (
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
                onClose={handleClose}
              />
            )}
          </AnimatePresence>
        )}

        {/* BOTTOM ZONE: Three wallet cards (DOM order: Solo -> Business -> Scale) */}
        <div className="mt-8 grid grid-cols-1 items-end gap-3 md:mt-0 md:grid-cols-3 md:gap-4 lg:gap-7">
          {personaPlans.map((plan, index) => {
            const mobileOrderClass =
              plan.id === "business"
                ? "order-1 md:order-none"
                : plan.id === "solo"
                  ? "order-2 md:order-none"
                  : "order-3 md:order-none";

            const isPopupOpen = openPlanId === plan.id;
            const isWalletActive = isPopupOpen || jumpingPlanId === plan.id;

            return (
              <WalletCard
                key={plan.id}
                ref={(el) => {
                  walletRefs.current[plan.id] = el;
                }}
                plan={plan}
                index={index}
                isActive={isWalletActive}
                isPopupOpen={isPopupOpen}
                popoverId={activePopoverId}
                isInView={isInView}
                isSectionVisible={isSectionVisible}
                shouldReduceMotion={shouldReduceMotion}
                onSelect={handleSelectWallet}
                mobileOrderClass={mobileOrderClass}
              />
            );
          })}
        </div>
      </div>

      {/* Mobile (< md) Bottom Sheet */}
      {viewportMode === "mobile" && (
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
