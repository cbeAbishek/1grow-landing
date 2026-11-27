"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PRICING_WALLET_CONFIG } from "./pricingWalletConfig";

interface SparkBurstProps {
  active: boolean;
  burstKey: number;
  color: string;
  shouldReduceMotion: boolean;
  onComplete: () => void;
}

const SPARK_ANGLES = [-75, -45, -15, 15, 45, 75] as const;

export function SparkBurst({
  active,
  burstKey,
  color,
  shouldReduceMotion,
  onComplete,
}: SparkBurstProps) {
  const durationSec = PRICING_WALLET_CONFIG.jump.sparkDurationMs / 1000;

  useEffect(() => {
    if (!active || shouldReduceMotion) return;
    const timer = window.setTimeout(
      onComplete,
      PRICING_WALLET_CONFIG.jump.sparkDurationMs + 30
    );
    return () => window.clearTimeout(timer);
  }, [active, burstKey, shouldReduceMotion, onComplete]);

  if (shouldReduceMotion) return null;

  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key={burstKey}
          aria-hidden="true"
          initial={{ opacity: 1, scale: 0.55 }}
          animate={{ opacity: 0, scale: 1.35 }}
          exit={{ opacity: 0 }}
          transition={{ duration: durationSec, ease: "easeOut" }}
          onAnimationComplete={onComplete}
          className="pointer-events-none absolute -top-6 left-1/2 z-30 -translate-x-1/2"
        >
          <svg
            viewBox="0 0 120 72"
            fill="none"
            className="h-14 w-24 overflow-visible"
          >
            {SPARK_ANGLES.map((deg) => {
              const rad = ((deg - 90) * Math.PI) / 180;
              const r1 = 20;
              const r2 = 38;
              const x1 = 60 + Math.cos(rad) * r1;
              const y1 = 56 + Math.sin(rad) * r1;
              const x2 = 60 + Math.cos(rad) * r2;
              const y2 = 56 + Math.sin(rad) * r2;

              return (
                <line
                  key={deg}
                  x1={x1.toFixed(1)}
                  y1={y1.toFixed(1)}
                  x2={x2.toFixed(1)}
                  y2={y2.toFixed(1)}
                  stroke={color}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              );
            })}
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
