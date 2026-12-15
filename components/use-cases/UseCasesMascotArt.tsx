"use client";

import { useMemo } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { USE_CASES_ASSETS } from "@/data/useCases";

export type MascotArtVariant = "usecases" | "features" | "tutorials" | "solutions" | "blog";

const MASCOT_VARIANTS = {
  usecases: USE_CASES_ASSETS.mascot,
  features: {
    src: "/assert/mascot-scale.png",
    width: 1312,
    height: 1199,
    bbox: { x: 295, y: 52, w: 921, h: 1089 },
    includesWindowCards: false,
    placement: {
      centerXCqw: 25,
      visibleHeightCqw: 42,
      visibleBottomCqw: 39.37,
    },
  },
  tutorials: {
    src: "/assert/mascot-solo.png",
    width: 1312,
    height: 1199,
    bbox: { x: 190, y: 78, w: 1041, h: 989 },
    includesWindowCards: false,
    placement: {
      centerXCqw: 25,
      visibleHeightCqw: 42,
      visibleBottomCqw: 39.37,
    },
  },
  solutions: {
    src: "/assert/mascot-bussines.png",
    width: 1312,
    height: 1199,
    bbox: { x: 287, y: 48, w: 783, h: 1109 },
    includesWindowCards: false,
    placement: {
      centerXCqw: 25,
      visibleHeightCqw: 42,
      visibleBottomCqw: 39.37,
    },
  },
  blog: {
    src: "/assert/mascot-blog.png",
    width: 1024,
    height: 1024,
    bbox: { x: 196, y: 82, w: 627, h: 863 },
    includesWindowCards: false,
    placement: {
      centerXCqw: 25,
      visibleHeightCqw: 42,
      visibleBottomCqw: 39.37,
    },
  },
} as const;

/**
 * Hero mascot composition built around the 1Grow mascot assets.
 * Sizes and places the mascot from its measured opaque bbox (alpha > 8) inside
 * a 2.54:1 CSS container, paired with floating app-window cards and sparks.
 */
export function UseCasesMascotArt({
  variant = "usecases",
}: {
  variant?: MascotArtVariant;
} = {}) {
  const reducedMotion = Boolean(useReducedMotion());
  const mascot = MASCOT_VARIANTS[variant];

  const mascotBox = useMemo(() => {
    const { bbox, width, height, placement } = mascot;
    const scaleCqw = placement.visibleHeightCqw / bbox.h;
    const imgWidthCqw = width * scaleCqw;
    const imgHeightCqw = height * scaleCqw;
    const bboxCenterXRatio = (bbox.x + bbox.w / 2) / width;
    const bboxTopRatio = bbox.y / height;
    const visibleTopCqw =
      placement.visibleBottomCqw - placement.visibleHeightCqw;
    const imgLeftCqw = placement.centerXCqw - bboxCenterXRatio * imgWidthCqw;
    const imgTopCqw = visibleTopCqw - bboxTopRatio * imgHeightCqw;

    return {
      imgLeftCqw: Number(imgLeftCqw.toFixed(2)),
      imgTopCqw: Number(imgTopCqw.toFixed(2)),
      imgWidthCqw: Number(imgWidthCqw.toFixed(2)),
      imgHeightCqw: Number(imgHeightCqw.toFixed(2)),
    };
  }, [mascot]);

  return (
    <div
      aria-hidden="true"
      className="uc-hero-art-container relative isolate w-full aspect-[2.54/1] select-none pointer-events-none"
    >
      {/* Floating app window cards fallback when the mascot asset does not embed them */}
      {!mascot.includesWindowCards && (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reducedMotion ? 0 : 0.5,
            delay: reducedMotion ? 0 : 0.22,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="absolute inset-0 z-10"
        >
          <motion.div
            animate={reducedMotion ? undefined : { y: [3, -3] }}
            transition={
              reducedMotion
                ? undefined
                : {
                    duration: 3,
                    repeat: Infinity,
                    repeatType: "reverse",
                    ease: "easeInOut",
                  }
            }
            className="relative h-full w-full"
          >
            {/* Purple browser-window card (~47% width) */}
            <div
              className="absolute right-[3cqw] top-[1cqw] w-[47cqw] h-[31cqw] rounded-[3cqw] border border-white/45 p-[2.4cqw]"
              style={{
                background:
                  "linear-gradient(145deg, #B79BF0 0%, #8F6DE8 100%)",
                boxShadow: "0 18px 34px -18px rgba(109, 74, 209, 0.55)",
              }}
            >
              {/* Top window chrome: 3 colored dots + white pill */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-[1.1cqw]">
                  <span className="h-[1.6cqw] w-[1.6cqw] rounded-full bg-[#FF7A59]" />
                  <span className="h-[1.6cqw] w-[1.6cqw] rounded-full bg-[#FACC15]" />
                  <span className="h-[1.6cqw] w-[1.6cqw] rounded-full bg-white" />
                </div>
                <span className="h-[1.7cqw] w-[10cqw] rounded-full bg-white/85" />
              </div>

              {/* Subtle UI rows inside purple window */}
              <div className="mt-[2.8cqw] flex flex-col gap-[1.7cqw]">
                <span className="h-[2cqw] w-[68%] rounded-full bg-white/30" />
                <span className="h-[1.7cqw] w-[52%] rounded-full bg-white/22" />
                <div className="mt-[0.8cqw] grid grid-cols-2 gap-[1.6cqw]">
                  <span className="h-[6.5cqw] rounded-[1.5cqw] bg-white/18" />
                  <span className="h-[6.5cqw] rounded-[1.5cqw] bg-white/18" />
                </div>
              </div>
            </div>

            {/* White document card with 3 green check circles & grey lines */}
            <div
              className="absolute right-[21cqw] bottom-[2.2cqw] w-[26.5cqw] rounded-[2.4cqw] border border-white bg-white px-[2.3cqw] py-[2.1cqw]"
              style={{
                boxShadow: "0 16px 30px -16px rgba(30, 35, 56, 0.25)",
              }}
            >
              <div className="flex flex-col gap-[1.6cqw]">
                {[72, 60, 68].map((lineWidth, idx) => (
                  <div key={idx} className="flex items-center gap-[1.6cqw]">
                    <span className="flex h-[3.1cqw] w-[3.1cqw] shrink-0 items-center justify-center rounded-full bg-[#4ADE80]">
                      <svg
                        viewBox="0 0 12 12"
                        fill="none"
                        className="h-[1.8cqw] w-[1.8cqw]"
                      >
                        <path
                          d="M2.5 6.2L5 8.6L9.5 3.6"
                          stroke="#FFFFFF"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    <span
                      className="h-[1.4cqw] rounded-full bg-[#DCE1EC]"
                      style={{ width: `${lineWidth}%` }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Orange sticky card */}
            <div
              className="absolute right-[0.5cqw] bottom-[0.5cqw] w-[22.5cqw] rounded-[2.2cqw] border border-white/50 px-[2.2cqw] py-[2cqw] rotate-[3deg]"
              style={{
                background:
                  "linear-gradient(145deg, #FFB866 0%, #FF9A3D 100%)",
                boxShadow: "0 14px 28px -14px rgba(249, 115, 22, 0.45)",
              }}
            >
              <div className="flex flex-col gap-[1.5cqw]">
                <span className="h-[1.8cqw] w-[58%] rounded-full bg-white/80" />
                <span className="h-[1.3cqw] w-[86%] rounded-full bg-white/55" />
                <span className="h-[1.3cqw] w-[70%] rounded-full bg-white/55" />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Mascot wrapper (entrance settle + subtle ±4px idle float) */}
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reducedMotion ? 0 : 0.5,
          delay: reducedMotion ? 0 : 0.14,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="absolute inset-0 z-20"
      >
        <motion.div
          animate={reducedMotion ? undefined : { y: [-4, 4] }}
          transition={
            reducedMotion
              ? undefined
              : {
                  duration: 2.5,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "easeInOut",
                }
          }
          className="relative h-full w-full"
        >
          {/* Three orange spark dashes near the mascot's raised thumbs-up hand */}
          {!mascot.includesWindowCards && variant === "usecases" && (
            <svg
              viewBox="0 0 48 48"
              fill="none"
              className="absolute left-[43.5cqw] top-[8.5cqw] z-30 h-[7.2cqw] w-[7.2cqw]"
            >
              <path
                d="M11 24L20 19"
                stroke="#FF5A1F"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <path
                d="M19 14L29 6"
                stroke="#FF7A2F"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <path
                d="M27 25L39 23"
                stroke="#FF5A1F"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
            </svg>
          )}

          <div
            data-usecase-mascot
            style={{
              left: `${mascotBox.imgLeftCqw}cqw`,
              top: `${mascotBox.imgTopCqw}cqw`,
              width: `${mascotBox.imgWidthCqw}cqw`,
              height: `${mascotBox.imgHeightCqw}cqw`,
            }}
            className="absolute"
          >
            <Image
              src={mascot.src}
              width={mascot.width}
              height={mascot.height}
              alt=""
              aria-hidden="true"
              priority
              sizes="(min-width: 1280px) 620px, (min-width: 768px) 44vw, 90vw"
              className="h-full w-full select-none object-contain"
            />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
