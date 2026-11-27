"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import {
  motion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  Calendar,
  Check,
  GraduationCap,
  Package,
  TrendingUp,
} from "lucide-react";

interface FloatingModulesProps {
  progress: MotionValue<number>;
  fadeWindow: readonly [number, number];
  driftYPx: number;
  shouldReduceMotion: boolean;
}

interface ConnectorCurve {
  id: string;
  d: string;
  nodeX: number;
  nodeY: number;
  stroke: string;
  nodeFill: string;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const LEFT_CARDS = [
  {
    id: "training",
    title: "Training",
    sub: "Classes, Batches, Attendance & more",
    icon: GraduationCap,
    rotate: -12,
    positionClass: "top-6 left-0 xl:left-1",
    floatDelay: 0,
    floatDuration: 6.4,
    stroke: "#C4B5FD",
    nodeFill: "#8B5CF6",
    targetYRatio: -0.26,
  },
  {
    id: "events",
    title: "Events",
    sub: "Enquiries, Planning, Teams & Billing",
    icon: Calendar,
    rotate: -4,
    positionClass: "top-[40%] left-0",
    floatDelay: 0.9,
    floatDuration: 7.2,
    stroke: "#C4B5FD",
    nodeFill: "#FF5A1F",
    targetYRatio: 0,
  },
  {
    id: "rental",
    title: "Rental",
    sub: "Inventory, Bookings, Dispatch & Return",
    icon: Package,
    rotate: 8,
    positionClass: "bottom-10 left-0 xl:left-1",
    floatDelay: 1.6,
    floatDuration: 7.8,
    stroke: "#FDBA9A",
    nodeFill: "#16A34A",
    targetYRatio: 0.26,
  },
] as const;

const RIGHT_CARDS = {
  revenue: {
    rotate: 7,
    stroke: "#C4B5FD",
    nodeFill: "#FF5A1F",
    targetYRatio: -0.22,
  },
  checklist: {
    rotate: -6,
    stroke: "#C4B5FD",
    nodeFill: "#16A34A",
    targetYRatio: 0.16,
  },
} as const;

const SOLO_RESTING_ROTATE_DEG = -2;
const SCALE_RESTING_ROTATE_DEG = 2;
const NODE_CLEARANCE_PX = 5;
const CARD_TUCK_PX = 4;

/**
 * Computes a point on an element's rotated edge in stage coordinates using
 * un-transformed layout offsets so scroll/idle transforms never skew anchors.
 */
function getRotatedPoint(
  cx: number,
  cy: number,
  localX: number,
  localY: number,
  angleDeg: number
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return {
    x: cx + localX * cos - localY * sin,
    y: cy + localX * sin + localY * cos,
  };
}

function buildBezierConnector(
  id: string,
  startX: number,
  startY: number,
  nodeX: number,
  nodeY: number,
  dockX: number,
  stroke: string,
  nodeFill: string
): ConnectorCurve {
  const dx = nodeX - startX;
  const cp1x = startX + dx * 0.48;
  const cp2x = nodeX - dx * 0.42;

  return {
    id,
    d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} C ${cp1x.toFixed(1)} ${startY.toFixed(1)}, ${cp2x.toFixed(1)} ${nodeY.toFixed(1)}, ${nodeX.toFixed(1)} ${nodeY.toFixed(1)} L ${dockX.toFixed(1)} ${nodeY.toFixed(1)}`,
    nodeX,
    nodeY,
    stroke,
    nodeFill,
  };
}

export function FloatingModules({
  progress,
  fadeWindow,
  driftYPx,
  shouldReduceMotion,
}: FloatingModulesProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const leftCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const revenueRef = useRef<HTMLDivElement>(null);
  const checklistRef = useRef<HTMLDivElement>(null);

  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({
    w: 0,
    h: 0,
  });
  const [connectors, setConnectors] = useState<ConnectorCurve[]>([]);

  const opacity = useTransform(progress, [fadeWindow[0], fadeWindow[1]], [0, 1], {
    clamp: true,
  });
  const driftY = useTransform(
    progress,
    [fadeWindow[0], fadeWindow[1]],
    [driftYPx, 0],
    { clamp: true }
  );

  useIsomorphicLayoutEffect(() => {
    const rootEl = rootRef.current;
    if (!rootEl) return;

    const stageEl = rootEl.parentElement;
    const gridEl = rootEl.nextElementSibling as HTMLElement | null;
    if (!stageEl || !gridEl) return;

    const soloEl = gridEl.children[0] as HTMLElement | undefined;
    const scaleEl = gridEl.children[2] as HTMLElement | undefined;

    const computeConnectors = () => {
      const stageW = stageEl.offsetWidth;
      const stageH = stageEl.offsetHeight;
      if (stageW === 0 || stageH === 0 || !soloEl || !scaleEl) return;

      // Skip measurement while hidden below lg (< 1024px)
      if (getComputedStyle(rootEl).display === "none") return;

      const soloCx =
        gridEl.offsetLeft + soloEl.offsetLeft + soloEl.offsetWidth / 2;
      const soloCy =
        gridEl.offsetTop + soloEl.offsetTop + soloEl.offsetHeight / 2;
      const soloW = soloEl.offsetWidth;
      const soloH = soloEl.offsetHeight;

      const scaleCx =
        gridEl.offsetLeft + scaleEl.offsetLeft + scaleEl.offsetWidth / 2;
      const scaleCy =
        gridEl.offsetTop + scaleEl.offsetTop + scaleEl.offsetHeight / 2;
      const scaleW = scaleEl.offsetWidth;
      const scaleH = scaleEl.offsetHeight;

      const next: ConnectorCurve[] = [];

      for (const card of LEFT_CARDS) {
        const el = leftCardRefs.current[card.id];
        if (!el) continue;

        const cardCx = el.offsetLeft + el.offsetWidth / 2;
        const cardCy = el.offsetTop + el.offsetHeight / 2;
        const start = getRotatedPoint(
          cardCx,
          cardCy,
          el.offsetWidth / 2 - CARD_TUCK_PX,
          0,
          card.rotate
        );

        const soloEdge = getRotatedPoint(
          soloCx,
          soloCy,
          -soloW / 2,
          soloH * card.targetYRatio,
          SOLO_RESTING_ROTATE_DEG
        );

        const nodeX = soloEdge.x - NODE_CLEARANCE_PX;
        const dockX = soloEdge.x + 2;

        next.push(
          buildBezierConnector(
            card.id,
            start.x,
            start.y,
            nodeX,
            soloEdge.y,
            dockX,
            card.stroke,
            card.nodeFill
          )
        );
      }

      const rightPairs: Array<{
        id: "revenue" | "checklist";
        el: HTMLDivElement | null;
      }> = [
        { id: "revenue", el: revenueRef.current },
        { id: "checklist", el: checklistRef.current },
      ];

      for (const item of rightPairs) {
        if (!item.el) continue;
        const cfg = RIGHT_CARDS[item.id];
        const cardCx = item.el.offsetLeft + item.el.offsetWidth / 2;
        const cardCy = item.el.offsetTop + item.el.offsetHeight / 2;
        const start = getRotatedPoint(
          cardCx,
          cardCy,
          -(item.el.offsetWidth / 2) + CARD_TUCK_PX,
          0,
          cfg.rotate
        );

        const scaleEdge = getRotatedPoint(
          scaleCx,
          scaleCy,
          scaleW / 2,
          scaleH * cfg.targetYRatio,
          SCALE_RESTING_ROTATE_DEG
        );

        const nodeX = scaleEdge.x + NODE_CLEARANCE_PX;
        const dockX = scaleEdge.x - 2;

        next.push(
          buildBezierConnector(
            item.id,
            start.x,
            start.y,
            nodeX,
            scaleEdge.y,
            dockX,
            cfg.stroke,
            cfg.nodeFill
          )
        );
      }

      setStageSize((prev) =>
        prev.w === stageW && prev.h === stageH ? prev : { w: stageW, h: stageH }
      );
      setConnectors(next);
    };

    computeConnectors();

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => computeConnectors())
        : undefined;

    observer?.observe(stageEl);
    observer?.observe(gridEl);
    if (soloEl) observer?.observe(soloEl);
    if (scaleEl) observer?.observe(scaleEl);
    window.addEventListener("resize", computeConnectors);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", computeConnectors);
    };
  }, []);

  return (
    <motion.div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 hidden select-none lg:block"
      style={{
        opacity: shouldReduceMotion ? 1 : opacity,
        y: shouldReduceMotion ? 0 : driftY,
      }}
    >
      {/* Responsive SVG wireframe connectors (behind all cards, above background) */}
      {stageSize.w > 0 && stageSize.h > 0 && connectors.length > 0 && (
        <svg
          viewBox={`0 0 ${stageSize.w} ${stageSize.h}`}
          fill="none"
          className="absolute inset-0 z-0 h-full w-full overflow-visible"
        >
          {connectors.map((conn) => (
            <g key={conn.id}>
              <path
                d={conn.d}
                stroke={conn.stroke}
                strokeWidth="1.5"
                strokeDasharray="4 4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx={conn.nodeX}
                cy={conn.nodeY}
                r="4"
                fill={conn.nodeFill}
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            </g>
          ))}
        </svg>
      )}

      {/* Left floating module cards (positioned cleanly in the left gutter) */}
      {LEFT_CARDS.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            ref={(el) => {
              leftCardRefs.current[card.id] = el;
            }}
            className={`absolute z-10 ${card.positionClass}`}
            style={{ transform: `rotate(${card.rotate}deg)` }}
          >
            <motion.div
              animate={
                shouldReduceMotion
                  ? undefined
                  : { y: [-6, 6, -6] }
              }
              transition={
                shouldReduceMotion
                  ? undefined
                  : {
                      duration: card.floatDuration,
                      delay: card.floatDelay,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
              }
              className="w-[172px] rounded-2xl border border-white/80 bg-gradient-to-br from-white/95 via-white/90 to-[#F3EEFF]/90 p-3.5 shadow-[0_16px_36px_-10px_rgba(15,23,42,0.12)] ring-1 ring-[#0F172A]/[0.05] backdrop-blur-md"
            >
              <div className="mb-2 inline-flex size-8 items-center justify-center rounded-xl bg-[#FFF1EA] text-[#FF5A1F]">
                <Icon className="size-4" strokeWidth={2.2} />
              </div>
              <p className="font-display text-sm font-extrabold leading-tight text-[#0F172A]">
                {card.title}
              </p>
              <p className="mt-1 text-[11px] font-medium leading-snug text-[#64748B]">
                {card.sub}
              </p>
            </motion.div>
          </div>
        );
      })}

      {/* Upper-right: glass card with orange ascending bar chart + trending arrow */}
      <div
        ref={revenueRef}
        className="absolute right-0 top-16 z-10 xl:right-1"
        style={{ transform: `rotate(${RIGHT_CARDS.revenue.rotate}deg)` }}
      >
        <motion.div
          animate={shouldReduceMotion ? undefined : { y: [-6, 6, -6] }}
          transition={
            shouldReduceMotion
              ? undefined
              : {
                  duration: 6.8,
                  delay: 0.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
          }
          className="w-[170px] rounded-2xl border border-white/80 bg-gradient-to-br from-white/95 via-white/90 to-[#F3EEFF]/90 p-3.5 shadow-[0_16px_36px_-10px_rgba(15,23,42,0.12)] ring-1 ring-[#0F172A]/[0.05] backdrop-blur-md"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#0F172A]">
              Revenue
            </span>
            <span className="inline-flex size-6 items-center justify-center rounded-lg bg-[#FFF1EA] text-[#FF5A1F]">
              <TrendingUp className="size-3.5" strokeWidth={2.5} />
            </span>
          </div>
          <div className="flex h-12 items-end gap-2 px-1 pt-1">
            <span className="h-4 flex-1 rounded-t-md bg-[#FFD9C7]" />
            <span className="h-6 flex-1 rounded-t-md bg-[#FFB494]" />
            <span className="h-8 flex-1 rounded-t-md bg-[#FF8A5B]" />
            <span className="h-11 flex-1 rounded-t-md bg-[#FF5A1F]" />
          </div>
        </motion.div>
      </div>

      {/* Lower-right: small glass card with two rows (green check circle + grey skeleton line) */}
      <div
        ref={checklistRef}
        className="absolute right-0 top-[52%] z-10 xl:right-1"
        style={{ transform: `rotate(${RIGHT_CARDS.checklist.rotate}deg)` }}
      >
        <motion.div
          animate={shouldReduceMotion ? undefined : { y: [-6, 6, -6] }}
          transition={
            shouldReduceMotion
              ? undefined
              : {
                  duration: 7.5,
                  delay: 1.3,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
          }
          className="w-[166px] space-y-2.5 rounded-2xl border border-white/80 bg-gradient-to-br from-white/95 via-white/90 to-[#F3EEFF]/90 p-3.5 shadow-[0_16px_36px_-10px_rgba(15,23,42,0.12)] ring-1 ring-[#0F172A]/[0.05] backdrop-blur-md"
        >
          <div className="flex items-center gap-2.5">
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#E8F8EE] text-[#16A34A]">
              <Check className="size-3" strokeWidth={3} />
            </span>
            <span className="h-2 flex-1 rounded-full bg-slate-200/90" />
          </div>
          <div className="flex items-center gap-2.5">
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-[#E8F8EE] text-[#16A34A]">
              <Check className="size-3" strokeWidth={3} />
            </span>
            <span className="h-2 w-3/4 rounded-full bg-slate-200/90" />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
