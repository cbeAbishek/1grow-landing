"use client";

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
 * Plain <img> persona GIF player supporting true Blob-backed restarts, GCE-parsed
 * one-shot playback, flicker-free static frame hold, and visual center alignment.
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
  const { imgSrc, imgKey, handleImgRef, handleImgLoad } = usePersonaGif({
    src,
    stillSrc,
    mode,
    afterOnce,
    fallbackDurationMs,
    restartToken,
    reducedMotion,
    onOnceComplete,
  });

  return (
    <img
      key={imgKey}
      ref={handleImgRef}
      src={imgSrc}
      alt=""
      aria-hidden="true"
      draggable={false}
      onLoad={handleImgLoad}
      style={{
        transform: `translate(${visualCenterOffsetX}%, ${visualTopOffset})`,
      }}
      className={className}
    />
  );
}
