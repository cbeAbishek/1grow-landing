"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { PRICING_WALLET_CONFIG } from "./pricingWalletConfig";

export interface ConnectorPoint {
  x: number;
  y: number;
}

export interface ConnectorBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface ConnectorAnchorMetrics {
  stageW: number;
  stageH: number;
  popupRect: ConnectorBox;
  walletCenterX: number;
  innerCardOpenTopY: number;
  textBox: ConnectorBox | null;
}

export interface ZigzagPathResult {
  d: string;
  start: ConnectorPoint;
  end: ConnectorPoint;
  interiorVertices: ConnectorPoint[];
}

function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

/** Liang-Barsky segment-AABB intersection test */
function segmentIntersectsBox(
  p1: ConnectorPoint,
  p2: ConnectorPoint,
  box: ConnectorBox
): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;

  const checks: [number, number][] = [
    [-dx, p1.x - box.left],
    [dx, box.right - p1.x],
    [-dy, p1.y - box.top],
    [dy, box.bottom - p1.y],
  ];

  for (const [p, q] of checks) {
    if (p === 0) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }
  return t0 <= t1;
}

function pushOutsideBox(
  pt: ConnectorPoint,
  box: ConnectorBox | null,
  stageW: number,
  stageH: number,
  pad: number
): ConnectorPoint {
  let { x, y } = pt;
  if (
    box &&
    x > box.left &&
    x < box.right &&
    y > box.top &&
    y < box.bottom
  ) {
    // Prefer shifting down below the text column or right past it
    const distBottom = Math.abs(box.bottom - y);
    const distRight = Math.abs(box.right - x);
    if (distBottom <= distRight && box.bottom <= stageH - pad) {
      y = box.bottom;
    } else if (box.right <= stageW - pad) {
      x = box.right;
    } else {
      y = box.top;
    }
  }
  return {
    x: Number(clamp(x, pad, stageW - pad).toFixed(1)),
    y: Number(clamp(y, pad, stageH - pad).toFixed(1)),
  };
}

function generateSegmentZigzag(
  from: ConnectorPoint,
  to: ConnectorPoint,
  stepPx: number,
  amplitudePx: number,
  minTeeth: number,
  safeBox: ConnectorBox | null,
  stageW: number,
  stageH: number,
  pad: number,
  startSign: 1 | -1
): { points: ConnectorPoint[]; endSign: 1 | -1 } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);

  if (len < 2) {
    return { points: [], endSign: startSign };
  }

  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  const teethCount = Math.max(minTeeth, Math.floor(len / stepPx) - 1);
  const amp = len < 48 ? Math.min(amplitudePx, Math.max(5, len * 0.22)) : amplitudePx;

  const pts: ConnectorPoint[] = [];
  let sign: 1 | -1 = startSign;

  for (let i = 1; i <= teethCount; i++) {
    const t = i / (teethCount + 1);
    const raw: ConnectorPoint = {
      x: from.x + dx * t + nx * sign * amp,
      y: from.y + dy * t + ny * sign * amp,
    };
    pts.push(pushOutsideBox(raw, safeBox, stageW, stageH, pad));
    sign = sign === 1 ? -1 : 1;
  }

  return { points: pts, endSign: sign };
}

/**
 * Builds the dotted zigzag wireframe polyline from popup bottom edge A to
 * open inner-card top B, keeping every vertex inside the stage and clear of text.
 */
export function buildZigzagConnectorPath(
  metrics: ConnectorAnchorMetrics
): ZigzagPathResult | null {
  const { stageW, stageH, popupRect, walletCenterX, innerCardOpenTopY, textBox } =
    metrics;
  if (stageW <= 0 || stageH <= 0) return null;

  const cfg = PRICING_WALLET_CONFIG.connector;
  const pad = cfg.stagePaddingPx;

  const clampedAX = clamp(
    walletCenterX,
    popupRect.left + cfg.clampInsetPx,
    popupRect.right - cfg.clampInsetPx
  );
  const start: ConnectorPoint = {
    x: Number(clamp(clampedAX, pad, stageW - pad).toFixed(1)),
    y: Number(clamp(popupRect.bottom, pad, stageH - pad).toFixed(1)),
  };
  const end: ConnectorPoint = {
    x: Number(clamp(walletCenterX, pad, stageW - pad).toFixed(1)),
    y: Number(
      clamp(innerCardOpenTopY - cfg.endGapAboveCardPx, pad, stageH - pad).toFixed(1)
    ),
  };

  const safeBox: ConnectorBox | null = textBox
    ? {
        left: textBox.left - 10,
        top: textBox.top - 10,
        right: textBox.right + 14,
        bottom: textBox.bottom + 14,
      }
    : null;

  let interiorVertices: ConnectorPoint[] = [];

  if (safeBox && segmentIntersectsBox(start, end, safeBox)) {
    // Route cleanly down below the text column before traversing horizontally
    const waypointY = clamp(safeBox.bottom + cfg.amplitudePx + 2, start.y, stageH - pad);
    const waypoint: ConnectorPoint = pushOutsideBox(
      { x: start.x, y: waypointY },
      safeBox,
      stageW,
      stageH,
      pad
    );

    const leg1Len = Math.hypot(waypoint.x - start.x, waypoint.y - start.y);
    const leg2Len = Math.hypot(end.x - waypoint.x, end.y - waypoint.y);
    const totalLen = leg1Len + leg2Len || 1;
    const leg1Min = leg1Len > 24 ? Math.max(1, Math.round((cfg.minTeeth * leg1Len) / totalLen)) : 0;
    const leg2Min = Math.max(1, cfg.minTeeth - leg1Min);

    const seg1 =
      leg1Min > 0
        ? generateSegmentZigzag(
            start,
            waypoint,
            cfg.stepPx,
            Math.min(cfg.amplitudePx, 7),
            leg1Min,
            safeBox,
            stageW,
            stageH,
            pad,
            1
          )
        : { points: [], endSign: 1 as const };

    const seg2 = generateSegmentZigzag(
      waypoint,
      end,
      cfg.stepPx,
      Math.min(cfg.amplitudePx, 8),
      leg2Min,
      safeBox,
      stageW,
      stageH,
      pad,
      seg1.endSign
    );

    interiorVertices = [...seg1.points, waypoint, ...seg2.points];
  } else {
    const seg = generateSegmentZigzag(
      start,
      end,
      cfg.stepPx,
      cfg.amplitudePx,
      cfg.minTeeth,
      safeBox,
      stageW,
      stageH,
      pad,
      1
    );
    interiorVertices = seg.points;
  }

  const allPoints = [start, ...interiorVertices, end];
  const d = allPoints
    .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
    .join(" ");

  return { d, start, end, interiorVertices };
}

interface PlanConnectorProps {
  metrics: ConnectorAnchorMetrics;
  accentHex: string;
  shouldReduceMotion: boolean;
}

export function PlanConnector({
  metrics,
  accentHex,
  shouldReduceMotion,
}: PlanConnectorProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const maskId = `connector-mask-${uid}`;
  const pathData = buildZigzagConnectorPath(metrics);
  if (!pathData) return null;

  const cfg = PRICING_WALLET_CONFIG.connector;
  const totalDelaySec =
    (PRICING_WALLET_CONFIG.jump.popoverOpenDelayMs + cfg.drawDelayAfterOpenMs) /
    1000;
  const drawDurationSec = cfg.drawDurationMs / 1000;
  const fadeOutSec = cfg.fadeOutDurationMs / 1000;

  return (
    <motion.svg
      data-plan-connector
      aria-hidden="true"
      viewBox={`0 0 ${metrics.stageW} ${metrics.stageH}`}
      fill="none"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: fadeOutSec, ease: "easeOut" },
      }}
      className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full overflow-visible lg:block"
    >
      <defs>
        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width={metrics.stageW}
          height={metrics.stageH}
        >
          <motion.path
            d={pathData.d}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={16}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : {
                    duration: drawDurationSec,
                    delay: totalDelaySec,
                    ease: [0.22, 1, 0.36, 1],
                  }
            }
          />
        </mask>
      </defs>

      <g mask={`url(#${maskId})`}>
        <path
          d={pathData.d}
          fill="none"
          stroke={accentHex}
          strokeOpacity={cfg.strokeOpacity}
          strokeWidth={cfg.strokeWidth}
          strokeDasharray={cfg.dashArray}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {cfg.showVertexDots &&
          pathData.interiorVertices.map((pt, idx) => (
            <circle
              key={`${idx}-${pt.x}-${pt.y}`}
              cx={pt.x}
              cy={pt.y}
              r={cfg.vertexDotRadiusPx}
              fill={accentHex}
              fillOpacity={cfg.strokeOpacity}
            />
          ))}
      </g>

      {/* Start node A on popup bottom edge */}
      <motion.circle
        cx={pathData.start.x}
        cy={pathData.start.y}
        r={cfg.nodeRadiusPx}
        fill="#FFFFFF"
        stroke={accentHex}
        strokeWidth={cfg.nodeStrokePx}
        initial={shouldReduceMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : { duration: 0.16, delay: totalDelaySec, ease: "easeOut" }
        }
        style={{ transformOrigin: `${pathData.start.x}px ${pathData.start.y}px` }}
      />

      {/* End node B above the open inner card, pops in last */}
      <motion.circle
        cx={pathData.end.x}
        cy={pathData.end.y}
        r={cfg.nodeRadiusPx}
        fill="#FFFFFF"
        stroke={accentHex}
        strokeWidth={cfg.nodeStrokePx}
        initial={shouldReduceMotion ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : {
                type: "spring",
                stiffness: 420,
                damping: 20,
                delay: totalDelaySec + drawDurationSec - 0.04,
              }
        }
        style={{ transformOrigin: `${pathData.end.x}px ${pathData.end.y}px` }}
      />
    </motion.svg>
  );
}
