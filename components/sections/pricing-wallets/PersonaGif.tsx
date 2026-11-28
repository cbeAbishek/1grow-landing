"use client";

import { cn } from "@/lib/utils";
import {
  usePersonaGif,
  type AfterOnceBehavior,
  type PersonaGifMode,
} from "./usePersonaGif";

interface PersonaGifProps {
  src: string;
  stillSrc?: string;
  mode: PersonaGifMode;
  afterOnce?: AfterOnceBehavior;
  fallbackDurationMs: number;
  restartToken: number;
  reducedMotion: boolean;
  visualCenterOffsetX?: number;
  visualTopOffset?: string;
  onOnceComplete?: () => void;
  className?: string;
}

/**
 * Zero-flicker dual-layer persona player: keeps the static PNG mounted as the
 * base layer at all times and overlays a fresh Blob-backed GIF only while playing.
 */
export function PersonaGif({
  src,
  stillSrc,
  mode,
  afterOnce = "hold",
  fallbackDurationMs,
  restartToken,
  reducedMotion,
  visualCenterOffsetX = 0,
  visualTopOffset = "0%",
  onOnceComplete,
  className,
}: PersonaGifProps) {
  const {
    stillImageSrc,
    activeGifSrc,
    gifKey,
    showGifLayer,
    gifDecoded,
    handleGifRef,
    handleGifLoad,
  } = usePersonaGif({
    src,
    stillSrc,
    mode,
    afterOnce,
    fallbackDurationMs,
    restartToken,
    reducedMotion,
    onOnceComplete,
  });

  const alignStyle = {
    transform: `translate(${visualCenterOffsetX}%, ${visualTopOffset})`,
  };

  return (
    <div className="relative h-full w-full">
      {/* Static base layer: always mounted and visible beneath/between plays to prevent flicker */}
      <img
        src={stillImageSrc}
        alt=""
        aria-hidden="true"
        draggable={false}
        style={alignStyle}
        className={cn(
          className,
          "absolute inset-0 transition-opacity duration-75",
          showGifLayer && gifDecoded ? "opacity-0" : "opacity-100"
        )}
      />

      {/* Active one-shot/loop GIF layer: revealed only once decoded */}
      {showGifLayer && activeGifSrc && (
        <img
          key={gifKey}
          ref={handleGifRef}
          src={activeGifSrc}
          alt=""
          aria-hidden="true"
          draggable={false}
          onLoad={handleGifLoad}
          style={alignStyle}
          className={cn(
            className,
            "absolute inset-0 transition-opacity duration-75",
            gifDecoded ? "opacity-100" : "opacity-0"
          )}
        />
      )}
    </div>
  );
}
