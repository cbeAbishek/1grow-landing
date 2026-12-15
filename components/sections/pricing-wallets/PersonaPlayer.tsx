"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type PersonaMode = "rest" | "once" | "hold";

export interface MascotBBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MascotManifestEntry {
  id: string;
  src: string;
  animated: boolean;
  width: number;
  height: number;
  bbox: MascotBBox;
  durationMs?: number;
}

interface SlotState {
  src: string;
  mode: PersonaMode;
  instanceId: number;
}

interface PersonaPlayerProps {
  manifest: MascotManifestEntry;
  mode: PersonaMode;
  restartToken: number;
  reducedMotion: boolean;
  sizes?: string;
  onOnceStart?: () => void;
  onOnceComplete?: () => void;
  className?: string;
}

const preloadedSrcs = new Set<string>();

export function preloadMascotMedia(manifest: MascotManifestEntry): void {
  if (typeof window === "undefined" || !manifest.animated) return;
  const basePath = manifest.src.replace(/\/[^/]+$/, "");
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
 * Renders either a static mascot via `next/image` (bypassing double-buffer swap)
 * or an animated WebP mascot with rest -> once -> hold double-buffering.
 */
export function PersonaPlayer({
  manifest,
  mode,
  restartToken,
  reducedMotion,
  sizes = "(max-width: 1023px) 260px, 280px",
  onOnceStart,
  onOnceComplete,
  className,
}: PersonaPlayerProps) {
  if (!manifest.animated) {
    return (
      <StaticMascotPlayer
        manifest={manifest}
        mode={mode}
        restartToken={restartToken}
        reducedMotion={reducedMotion}
        sizes={sizes}
        onOnceStart={onOnceStart}
        onOnceComplete={onOnceComplete}
        className={className}
      />
    );
  }

  return (
    <AnimatedMascotPlayer
      manifest={manifest}
      mode={mode}
      restartToken={restartToken}
      reducedMotion={reducedMotion}
      onOnceStart={onOnceStart}
      onOnceComplete={onOnceComplete}
      className={className}
    />
  );
}

function StaticMascotPlayer({
  manifest,
  mode,
  restartToken,
  reducedMotion,
  sizes,
  onOnceStart,
  onOnceComplete,
  className,
}: PersonaPlayerProps) {
  const onOnceStartRef = useRef(onOnceStart);
  onOnceStartRef.current = onOnceStart;
  const onOnceCompleteRef = useRef(onOnceComplete);
  onOnceCompleteRef.current = onOnceComplete;
  const prevTriggerRef = useRef<string>("");

  useEffect(() => {
    const key = `${mode}:${restartToken}`;
    if (prevTriggerRef.current === key) return;
    prevTriggerRef.current = key;

    if (mode !== "once" || reducedMotion) return;
    onOnceStartRef.current?.();
    const timer = window.setTimeout(() => {
      onOnceCompleteRef.current?.();
    }, manifest.durationMs ?? 360);
    return () => window.clearTimeout(timer);
  }, [manifest.durationMs, mode, reducedMotion, restartToken]);

  return (
    <Image
      src={manifest.src}
      width={manifest.width}
      height={manifest.height}
      sizes={sizes}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={className}
    />
  );
}

function AnimatedMascotPlayer({
  manifest,
  mode,
  restartToken,
  reducedMotion,
  onOnceStart,
  onOnceComplete,
  className,
}: PersonaPlayerProps) {
  const basePath = manifest.src.replace(/\/[^/]+$/, "");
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

  const effectiveReducedMotion = reducedMotion || mediaReducedMotion;
  const targetMode: PersonaMode = effectiveReducedMotion ? "rest" : mode;
  const targetSrc =
    targetMode === "once" ? onceSrc : targetMode === "hold" ? holdSrc : restSrc;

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

    if (prev.mode === targetMode && prev.src === targetSrc && !isRestartOnce) {
      return;
    }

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
              reject(new Error(`Failed to load mascot asset: ${targetSrc}`));
            };
            const cleanup = () => {
              img.removeEventListener("load", onLoad);
              img.removeEventListener("error", onError);
            };
            img.addEventListener("load", onLoad, { once: true });
            img.addEventListener("error", onError, { once: true });
          });
        } else if (img.naturalWidth === 0) {
          throw new Error(`Broken mascot asset: ${targetSrc}`);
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

        if (targetMode === "once") {
          lastOnceStartAtRef.current = performance.now();
          onOnceStartRef.current?.();
          onceTimerRef.current = window.setTimeout(() => {
            if (!isMountedRef.current || transitionIdRef.current !== myTransitionId) {
              return;
            }
            onceTimerRef.current = undefined;
            onOnceCompleteRef.current?.();
          }, manifest.durationMs ?? 1200);
        }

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
