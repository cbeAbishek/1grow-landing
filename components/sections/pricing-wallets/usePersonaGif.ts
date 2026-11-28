"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type PersonaGifMode = "loop" | "once" | "hold";
export type AfterOnceBehavior = "hold" | "loop";

interface CachedGifData {
  blob: Blob;
  durationMs: number | null;
}

const gifCache = new Map<string, Promise<CachedGifData>>();

/**
 * Parses a GIF87a/89a binary stream and sums Graphic Control Extension delays
 * (in ms, treating frame delays <= 1 centisecond as 10cs = 100ms per browser convention).
 */
export function parseGifDurationMs(buffer: ArrayBuffer): number | null {
  const bytes = new Uint8Array(buffer);
  if (bytes.length < 14) return null;

  const sig = String.fromCharCode(
    bytes[0],
    bytes[1],
    bytes[2],
    bytes[3],
    bytes[4],
    bytes[5]
  );
  if (sig !== "GIF87a" && sig !== "GIF89a") return null;

  let pos = 10;
  const gctPacked = bytes[10];
  pos += 3;

  if (gctPacked & 0x80) {
    const gctSize = 3 * (1 << ((gctPacked & 0x07) + 1));
    pos += gctSize;
  }

  let totalMs = 0;
  let frameCount = 0;

  while (pos < bytes.length) {
    const blockId = bytes[pos++];

    if (blockId === 0x3b) {
      break;
    }

    if (blockId === 0x21) {
      if (pos >= bytes.length) break;
      const label = bytes[pos++];

      if (label === 0xf9 && pos + 5 < bytes.length && bytes[pos] === 0x04) {
        const delayCs = bytes[pos + 2] | (bytes[pos + 3] << 8);
        const normalizedCs = delayCs <= 1 ? 10 : delayCs;
        totalMs += normalizedCs * 10;
        frameCount++;
      }

      while (pos < bytes.length) {
        const subLen = bytes[pos++];
        if (subLen === 0) break;
        pos += subLen;
      }
    } else if (blockId === 0x2c) {
      if (pos + 9 > bytes.length) break;
      const lctPacked = bytes[pos + 8];
      pos += 9;

      if (lctPacked & 0x80) {
        const lctSize = 3 * (1 << ((lctPacked & 0x07) + 1));
        pos += lctSize;
      }

      if (pos >= bytes.length) break;
      pos++;

      while (pos < bytes.length) {
        const subLen = bytes[pos++];
        if (subLen === 0) break;
        pos += subLen;
      }
    } else {
      break;
    }
  }

  return frameCount > 0 && totalMs > 0 ? totalMs : null;
}

function loadGifOnce(src: string): Promise<CachedGifData> {
  const existing = gifCache.get(src);
  if (existing) return existing;

  const promise = fetch(src)
    .then(async (res) => {
      if (!res.ok) throw new Error(`Failed to fetch GIF: ${src}`);
      const buffer = await res.arrayBuffer();
      const durationMs = parseGifDurationMs(buffer);
      const blob = new Blob([buffer], { type: "image/gif" });
      return { blob, durationMs };
    })
    .catch((err) => {
      gifCache.delete(src);
      throw err;
    });

  gifCache.set(src, promise);
  return promise;
}

export function captureImageFrame(imgEl: HTMLImageElement | null): string | null {
  if (!imgEl || !imgEl.complete || imgEl.naturalWidth === 0) return null;
  try {
    const canvas = document.createElement("canvas");
    canvas.width = imgEl.naturalWidth;
    canvas.height = imgEl.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(imgEl, 0, 0);
    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}

export interface UsePersonaGifOptions {
  src: string;
  stillSrc?: string;
  mode: PersonaGifMode;
  afterOnce?: AfterOnceBehavior;
  fallbackDurationMs: number;
  restartToken: number;
  reducedMotion: boolean;
  onOnceComplete?: () => void;
}

export interface UsePersonaGifResult {
  stillImageSrc: string;
  activeGifSrc: string | null;
  gifKey: string;
  showGifLayer: boolean;
  gifDecoded: boolean;
  handleGifRef: (el: HTMLImageElement | null) => void;
  handleGifLoad: () => void;
}

export function usePersonaGif({
  src,
  stillSrc,
  mode,
  afterOnce = "hold",
  fallbackDurationMs,
  restartToken,
  reducedMotion,
  onOnceComplete,
}: UsePersonaGifOptions): UsePersonaGifResult {
  const [blobData, setBlobData] = useState<CachedGifData | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [capturedHoldUrl, setCapturedHoldUrl] = useState<string | null>(null);
  const [holdReached, setHoldReached] = useState(mode === "hold");
  const [gifDecoded, setGifDecoded] = useState(false);

  const gifImgRef = useRef<HTMLImageElement | null>(null);
  const activeUrlRef = useRef<string | null>(null);
  const staleUrlRef = useRef<string | null>(null);
  const runIdRef = useRef(0);
  const timerRef = useRef<number | undefined>(undefined);
  const captureTimerRef = useRef<number | undefined>(undefined);
  const onOnceCompleteRef = useRef(onOnceComplete);
  onOnceCompleteRef.current = onOnceComplete;

  const clearPlaybackTimers = useCallback(() => {
    if (timerRef.current !== undefined) {
      window.clearTimeout(timerRef.current);
      timerRef.current = undefined;
    }
    if (captureTimerRef.current !== undefined) {
      window.clearTimeout(captureTimerRef.current);
      captureTimerRef.current = undefined;
    }
  }, []);

  // Preload static PNG so base layer is immediately available
  useEffect(() => {
    if (!stillSrc || typeof window === "undefined") return;
    const pre = new window.Image();
    pre.src = stillSrc;
  }, [stillSrc]);

  // Fetch & parse GIF bytes once per source (kept cached in memory for instant click playback)
  useEffect(() => {
    let cancelled = false;
    loadGifOnce(src)
      .then((data) => {
        if (!cancelled) setBlobData(data);
      })
      .catch(() => {
        // Fallback to raw src if fetch fails
      });
    return () => {
      cancelled = true;
    };
  }, [src]);

  // Manage fresh Blob object URLs only when actively playing ("once" or "loop")
  useEffect(() => {
    const runId = ++runIdRef.current;
    clearPlaybackTimers();

    if (reducedMotion || mode === "hold") {
      setHoldReached(true);
      setGifDecoded(false);
      return;
    }

    setHoldReached(false);
    setGifDecoded(false);

    if (blobData) {
      const nextUrl = URL.createObjectURL(blobData.blob);
      if (activeUrlRef.current && activeUrlRef.current !== nextUrl) {
        staleUrlRef.current = activeUrlRef.current;
      }
      activeUrlRef.current = nextUrl;
      setObjectUrl(nextUrl);
    }

    // Fallback safety timer in case onLoad never fires
    if (mode === "once") {
      const duration = blobData?.durationMs ?? fallbackDurationMs;
      timerRef.current = window.setTimeout(() => {
        if (runIdRef.current !== runId) return;
        if (afterOnce === "hold") setHoldReached(true);
        onOnceCompleteRef.current?.();
      }, duration + 250);
    }

    return clearPlaybackTimers;
  }, [
    blobData,
    mode,
    afterOnce,
    fallbackDurationMs,
    restartToken,
    reducedMotion,
    clearPlaybackTimers,
  ]);

  // Cleanup all object URLs & timers on unmount
  useEffect(() => {
    return () => {
      runIdRef.current++;
      clearPlaybackTimers();
      if (staleUrlRef.current) {
        URL.revokeObjectURL(staleUrlRef.current);
        staleUrlRef.current = null;
      }
      if (activeUrlRef.current) {
        URL.revokeObjectURL(activeUrlRef.current);
        activeUrlRef.current = null;
      }
    };
  }, [clearPlaybackTimers]);

  const handleGifRef = useCallback((el: HTMLImageElement | null) => {
    gifImgRef.current = el;
  }, []);

  // Reveal GIF layer only after frame 0 is decoded & start exact one-shot timer from decode
  const handleGifLoad = useCallback(() => {
    if (staleUrlRef.current) {
      URL.revokeObjectURL(staleUrlRef.current);
      staleUrlRef.current = null;
    }

    setGifDecoded(true);

    if (mode !== "once" || reducedMotion) return;

    const runId = runIdRef.current;
    clearPlaybackTimers();
    const duration = blobData?.durationMs ?? fallbackDurationMs;

    if (!stillSrc) {
      captureTimerRef.current = window.setTimeout(
        () => {
          if (runIdRef.current !== runId) return;
          const dataUrl = captureImageFrame(gifImgRef.current);
          if (dataUrl) setCapturedHoldUrl(dataUrl);
        },
        Math.max(40, duration - 40)
      );
    }

    timerRef.current = window.setTimeout(() => {
      if (runIdRef.current !== runId) return;
      if (afterOnce === "hold") {
        setHoldReached(true);
      }
      onOnceCompleteRef.current?.();
    }, duration);
  }, [
    afterOnce,
    blobData,
    clearPlaybackTimers,
    fallbackDurationMs,
    mode,
    reducedMotion,
    stillSrc,
  ]);

  const isHolding = reducedMotion || mode === "hold" || holdReached;
  const stillImageSrc = stillSrc || capturedHoldUrl || src;
  const activeGifSrc = isHolding ? null : objectUrl || src;
  const gifKey = `${mode}-${restartToken}-${objectUrl ?? "raw"}`;

  return {
    stillImageSrc,
    activeGifSrc,
    gifKey,
    showGifLayer: !isHolding,
    gifDecoded,
    handleGifRef,
    handleGifLoad,
  };
}
