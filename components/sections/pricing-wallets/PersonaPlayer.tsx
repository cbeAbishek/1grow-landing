"use client";

import { useEffect, useRef, useState } from "react";

export type PersonaMode = "loop" | "once" | "hold" | "still";

export interface PersonaManifest {
  id: string;
  width: number;
  height: number;
  frameCount: number;
  durationMs: number;
  fps: number;
  visualCenterX: number;
  visualTop: number;
  visualBottom: number;
  visualWidth: number;
}

interface SlotState {
  src: string;
  instanceId: number;
}

interface PersonaPlayerProps {
  basePath: string;
  manifest: PersonaManifest;
  mode: PersonaMode;
  restartToken: number;
  reducedMotion: boolean;
  isInViewport: boolean;
  preload?: boolean;
  onOnceStart?: () => void;
  onOnceComplete?: () => void;
  className?: string;
}

const preloadedSrcs = new Set<string>();

function preloadAndDecode(src: string): void {
  if (typeof window === "undefined" || preloadedSrcs.has(src)) return;
  preloadedSrcs.add(src);
  const img = new window.Image();
  img.decoding = "async";
  img.src = src;
  if (typeof img.decode === "function") {
    img.decode().catch(() => {
      // Ignore speculative preload decode rejections
    });
  }
}

/**
 * Double-buffered animated WebP persona player.
 * Renders two stacked <img> slots so mode changes and restarts only swap
 * visibility after the incoming image finishes decoding (zero blank frames).
 */
export function PersonaPlayer({
  basePath,
  manifest,
  mode,
  restartToken,
  reducedMotion,
  isInViewport,
  preload = false,
  onOnceStart,
  onOnceComplete,
  className,
}: PersonaPlayerProps) {
  const loopSrc = `${basePath}/loop.webp`;
  const onceSrc = `${basePath}/once.webp`;
  const firstSrc = `${basePath}/first.webp`;
  const lastSrc = `${basePath}/last.webp`;

  const [isTabVisible, setIsTabVisible] = useState<boolean>(() =>
    typeof document === "undefined" ? true : document.visibilityState !== "hidden"
  );
  const [mediaReducedMotion, setMediaReducedMotion] = useState<boolean>(() =>
    typeof window === "undefined"
      ? false
      : window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const handleVisibility = () => {
      setIsTabVisible(document.visibilityState !== "hidden");
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (e: MediaQueryListEvent) => {
      setMediaReducedMotion(e.matches);
    };
    setMediaReducedMotion(mql.matches);
    mql.addEventListener("change", handleChange);
    return () => mql.removeEventListener("change", handleChange);
  }, []);

  // Preload once.webp and last.webp on mount and on wallet hover/focus
  useEffect(() => {
    preloadAndDecode(firstSrc);
    preloadAndDecode(onceSrc);
    preloadAndDecode(lastSrc);
  }, [firstSrc, onceSrc, lastSrc]);

  useEffect(() => {
    if (!preload) return;
    preloadAndDecode(onceSrc);
    preloadAndDecode(lastSrc);
  }, [preload, onceSrc, lastSrc]);

  const effectiveReducedMotion = reducedMotion || mediaReducedMotion;

  // Effective playback mode accounting for reduced-motion, tab visibility, and viewport
  const effectiveMode: PersonaMode = effectiveReducedMotion
    ? "still"
    : !isTabVisible || !isInViewport
      ? "still"
      : mode;

  const targetSrc =
    effectiveMode === "still"
      ? firstSrc
      : effectiveMode === "hold"
        ? lastSrc
        : effectiveMode === "once"
          ? onceSrc
          : loopSrc;

  // Initialize slot 0 immediately so SSR and first paint show a valid image with zero CLS
  const [activeSlot, setActiveSlot] = useState<0 | 1>(0);
  const [slots, setSlots] = useState<[SlotState | null, SlotState | null]>(() => [
    { src: reducedMotion ? firstSrc : loopSrc, instanceId: 1 },
    null,
  ]);

  const activeSlotRef = useRef<0 | 1>(activeSlot);
  activeSlotRef.current = activeSlot;

  const slotImgRefs = useRef<[HTMLImageElement | null, HTMLImageElement | null]>([
    null,
    null,
  ]);

  const nextInstanceIdRef = useRef(2);
  const transitionIdRef = useRef(0);
  const onceTimerRef = useRef<number | undefined>(undefined);
  const swapRafRef = useRef<number | undefined>(undefined);
  const unmountRafRef = useRef<number | undefined>(undefined);

  const onOnceStartRef = useRef(onOnceStart);
  onOnceStartRef.current = onOnceStart;
  const onOnceCompleteRef = useRef(onOnceComplete);
  onOnceCompleteRef.current = onOnceComplete;

  const lastCommittedRef = useRef<{
    src: string;
    mode: PersonaMode;
    restartToken: number;
  }>({
    src: reducedMotion ? firstSrc : loopSrc,
    mode: reducedMotion ? "still" : "loop",
    restartToken: 0,
  });

  useEffect(() => {
    const clearAsyncWork = () => {
      if (onceTimerRef.current !== undefined) {
        window.clearTimeout(onceTimerRef.current);
        onceTimerRef.current = undefined;
      }
      if (swapRafRef.current !== undefined) {
        window.cancelAnimationFrame(swapRafRef.current);
        swapRafRef.current = undefined;
      }
      if (unmountRafRef.current !== undefined) {
        window.cancelAnimationFrame(unmountRafRef.current);
        unmountRafRef.current = undefined;
      }
    };

    const prev = lastCommittedRef.current;
    const isRestartOnce =
      effectiveMode === "once" && prev.restartToken !== restartToken;

    if (prev.src === targetSrc && prev.mode === effectiveMode && !isRestartOnce) {
      return;
    }

    lastCommittedRef.current = {
      src: targetSrc,
      mode: effectiveMode,
      restartToken,
    };

    const myTransitionId = ++transitionIdRef.current;
    clearAsyncWork();

    const currentActive = activeSlotRef.current;
    const incomingSlot: 0 | 1 = currentActive === 0 ? 1 : 0;
    const incomingInstanceId = nextInstanceIdRef.current++;

    setSlots((prevSlots) => {
      const next: [SlotState | null, SlotState | null] = [...prevSlots] as [
        SlotState | null,
        SlotState | null,
      ];
      next[incomingSlot] = { src: targetSrc, instanceId: incomingInstanceId };
      return next;
    });

    const waitAndSwap = async () => {
      const img = slotImgRefs.current[incomingSlot];
      if (!img) {
        swapRafRef.current = window.requestAnimationFrame(() => {
          if (transitionIdRef.current === myTransitionId) {
            void waitAndSwap();
          }
        });
        return;
      }

      try {
        if (!img.complete) {
          await new Promise<void>((resolve) => {
            const onDone = () => {
              img.removeEventListener("load", onDone);
              img.removeEventListener("error", onDone);
              resolve();
            };
            img.addEventListener("load", onDone, { once: true });
            img.addEventListener("error", onDone, { once: true });
          });
        }
        if (typeof img.decode === "function") {
          await img.decode();
        }
      } catch {
        // Fallback: proceed to swap even if decode rejects on cached/aborted frame
      }

      if (transitionIdRef.current !== myTransitionId) return;

      swapRafRef.current = window.requestAnimationFrame(() => {
        if (transitionIdRef.current !== myTransitionId) return;

        setActiveSlot(incomingSlot);

        if (effectiveMode === "once") {
          onOnceStartRef.current?.();
          onceTimerRef.current = window.setTimeout(() => {
            if (transitionIdRef.current !== myTransitionId) return;
            onOnceCompleteRef.current?.();
          }, manifest.durationMs);
        }

        // Unmount the old slot on the following paint frame after the new slot is visible
        unmountRafRef.current = window.requestAnimationFrame(() => {
          if (transitionIdRef.current !== myTransitionId) return;
          setSlots((prevSlots) => {
            const next: [SlotState | null, SlotState | null] = [
              ...prevSlots,
            ] as [SlotState | null, SlotState | null];
            next[currentActive] = null;
            return next;
          });
        });
      });
    };

    swapRafRef.current = window.requestAnimationFrame(() => {
      void waitAndSwap();
    });

    return () => {
      if (transitionIdRef.current === myTransitionId) {
        transitionIdRef.current++;
      }
      clearAsyncWork();
    };
  }, [effectiveMode, manifest.durationMs, restartToken, targetSrc]);

  return (
    <div className="relative h-full w-full">
      {([0, 1] as const).map((slotIndex) => {
        const slot = slots[slotIndex];
        if (!slot) return null;
        const isVisible = activeSlot === slotIndex;

        return (
          <img
            key={`${slotIndex}-${slot.instanceId}`}
            ref={(el) => {
              slotImgRefs.current[slotIndex] = el;
            }}
            src={slot.src}
            width={manifest.width}
            height={manifest.height}
            decoding="async"
            draggable={false}
            alt=""
            aria-hidden="true"
            style={{
              opacity: isVisible ? 1 : 0,
              imageRendering: "auto",
            }}
            className={className}
          />
        );
      })}
    </div>
  );
}
