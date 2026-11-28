"use client";

import { useEffect, useRef, useState } from "react";

export type PersonaMode = "rest" | "once" | "hold";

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
  visualBoundsPx?: {
    left: number;
    top: number;
    right: number;
    bottom: number;
    width: number;
    height: number;
  };
}

interface SlotState {
  src: string;
  mode: PersonaMode;
  instanceId: number;
}

interface PersonaPlayerProps {
  basePath: string;
  manifest: PersonaManifest;
  mode: PersonaMode;
  restartToken: number;
  reducedMotion: boolean;
  preload?: boolean;
  onOnceStart?: () => void;
  onOnceComplete?: () => void;
  className?: string;
}

const preloadedSrcs = new Set<string>();

export function preloadPersonaMedia(basePath: string): void {
  if (typeof window === "undefined") return;
  for (const file of ["first.webp", "once.webp", "last.webp"]) {
    const src = `${basePath}/${file}`;
    if (preloadedSrcs.has(src)) continue;
    preloadedSrcs.add(src);
    const img = new window.Image();
    img.decoding = "async";
    img.src = src;
    if (typeof img.decode === "function") {
      img.decode().catch(() => {
        preloadedSrcs.delete(src);
      });
    }
  }
}

/**
 * Double-buffered animated WebP persona player.
 * Static at rest (first.webp), plays once.webp on click, and holds last.webp
 * while the plan dialog is open. Swaps visibility only after incoming decode.
 */
export function PersonaPlayer({
  basePath,
  manifest,
  mode,
  restartToken,
  reducedMotion,
  preload = false,
  onOnceStart,
  onOnceComplete,
  className,
}: PersonaPlayerProps) {
  const restSrc = `${basePath}/first.webp`;
  const onceSrc = `${basePath}/once.webp`;
  const holdSrc = `${basePath}/last.webp`;

  const [mediaReducedMotion, setMediaReducedMotion] = useState<boolean>(() =>
    typeof window === "undefined"
      ? false
      : window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const handleChange = (e: MediaQueryListEvent) => {
      setMediaReducedMotion(e.matches);
    };
    setMediaReducedMotion(mql.matches);
    mql.addEventListener("change", handleChange);
    return () => mql.removeEventListener("change", handleChange);
  }, []);

  // Guard 7: preload & decode once.webp + last.webp on hover/focus/touchstart
  useEffect(() => {
    if (preload) {
      preloadPersonaMedia(basePath);
    }
  }, [basePath, preload]);

  // Guard 6: never start one-shot under prefers-reduced-motion
  const effectiveReducedMotion = reducedMotion || mediaReducedMotion;
  const targetMode: PersonaMode = effectiveReducedMotion ? "rest" : mode;
  const targetSrc =
    targetMode === "once" ? onceSrc : targetMode === "hold" ? holdSrc : restSrc;

  // Initialize slot 0 immediately with rest still (first.webp) so SSR & first paint have zero CLS
  const [activeSlot, setActiveSlot] = useState<0 | 1>(0);
  const [slots, setSlots] = useState<[SlotState | null, SlotState | null]>(() => [
    { src: restSrc, mode: "rest", instanceId: 1 },
    null,
  ]);

  const activeSlotRef = useRef<0 | 1>(activeSlot);
  activeSlotRef.current = activeSlot;

  const displayedRef = useRef<{
    mode: PersonaMode;
    src: string;
    restartToken: number;
  }>({
    mode: "rest",
    src: restSrc,
    restartToken: 0,
  });

  const slotImgRefs = useRef<[HTMLImageElement | null, HTMLImageElement | null]>([
    null,
    null,
  ]);
  const isMountedRef = useRef(true);
  const nextInstanceIdRef = useRef(2);
  const transitionIdRef = useRef(0);
  const lastOnceStartAtRef = useRef<number>(-Infinity);
  const onceTimerRef = useRef<number | undefined>(undefined);
  const swapRafRef = useRef<number | undefined>(undefined);
  const unmountRafRef = useRef<number | undefined>(undefined);

  const onOnceStartRef = useRef(onOnceStart);
  onOnceStartRef.current = onOnceStart;
  const onOnceCompleteRef = useRef(onOnceComplete);
  onOnceCompleteRef.current = onOnceComplete;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Guard 10: settle gracefully if tab is hidden mid-play (never freeze mid-frame)
  useEffect(() => {
    const handleVisibility = () => {
      if (
        document.visibilityState === "hidden" &&
        onceTimerRef.current !== undefined
      ) {
        window.clearTimeout(onceTimerRef.current);
        onceTimerRef.current = undefined;
        onOnceCompleteRef.current?.();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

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

    const prev = displayedRef.current;
    const isRestartOnce =
      targetMode === "once" && prev.restartToken !== restartToken;

    // Guard 9: mode changes are idempotent if target mode/src is already displayed
    if (prev.mode === targetMode && prev.src === targetSrc && !isRestartOnce) {
      return;
    }

    // Guard 5: ignore repeat "once" triggers for the same plan within 250ms while already playing
    if (
      targetMode === "once" &&
      prev.mode === "once" &&
      performance.now() - lastOnceStartAtRef.current < 250
    ) {
      return;
    }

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
      next[incomingSlot] = {
        src: targetSrc,
        mode: targetMode,
        instanceId: incomingInstanceId,
      };
      return next;
    });

    const waitAndSwap = async () => {
      if (!isMountedRef.current || transitionIdRef.current !== myTransitionId) {
        return;
      }

      const img = slotImgRefs.current[incomingSlot];
      if (!img) {
        swapRafRef.current = window.requestAnimationFrame(() => {
          void waitAndSwap();
        });
        return;
      }

      let loadFailed = false;
      try {
        if (!img.complete) {
          await new Promise<void>((resolve, reject) => {
            const onLoad = () => {
              cleanup();
              resolve();
            };
            const onError = () => {
              cleanup();
              reject(new Error(`Failed to load persona asset: ${targetSrc}`));
            };
            const cleanup = () => {
              img.removeEventListener("load", onLoad);
              img.removeEventListener("error", onError);
            };
            img.addEventListener("load", onLoad, { once: true });
            img.addEventListener("error", onError, { once: true });
          });
        } else if (img.naturalWidth === 0) {
          throw new Error(`Broken persona asset: ${targetSrc}`);
        }

        if (typeof img.decode === "function") {
          await img.decode();
        }
      } catch (err) {
        loadFailed = true;
        if (process.env.NODE_ENV !== "production") {
          console.warn(
            `[PersonaPlayer] Staying in rest due to decode/load failure for ${targetSrc}:`,
            err
          );
        }
      }

      if (!isMountedRef.current || transitionIdRef.current !== myTransitionId) {
        return;
      }

      // Guard 7: if asset failed to load, abort swap, keep visible still, and stay in rest
      if (loadFailed) {
        setSlots((prevSlots) => {
          const next: [SlotState | null, SlotState | null] = [...prevSlots] as [
            SlotState | null,
            SlotState | null,
          ];
          next[incomingSlot] = null;
          return next;
        });
        return;
      }

      swapRafRef.current = window.requestAnimationFrame(() => {
        if (!isMountedRef.current || transitionIdRef.current !== myTransitionId) {
          return;
        }

        displayedRef.current = {
          mode: targetMode,
          src: targetSrc,
          restartToken,
        };
        setActiveSlot(incomingSlot);

        // Guard 8: start end-of-play timer strictly when incoming layer becomes visible
        if (targetMode === "once") {
          lastOnceStartAtRef.current = performance.now();
          onOnceStartRef.current?.();
          onceTimerRef.current = window.setTimeout(() => {
            if (!isMountedRef.current || transitionIdRef.current !== myTransitionId) {
              return;
            }
            onceTimerRef.current = undefined;
            onOnceCompleteRef.current?.();
          }, manifest.durationMs);
        }

        // Unmount the old slot on the following paint frame after the new slot is visible
        unmountRafRef.current = window.requestAnimationFrame(() => {
          if (!isMountedRef.current || transitionIdRef.current !== myTransitionId) {
            return;
          }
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
  }, [manifest.durationMs, restartToken, targetMode, targetSrc]);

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
