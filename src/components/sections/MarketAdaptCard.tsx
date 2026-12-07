"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { EASE } from "../ui/SectionHeading";

// LP page › "Markets Move. Strategies Adapt.": a big animated card that shows the idea in one
// picture. Top: a market line that keeps scrolling (the market moves). Bottom: a DTF's allocation
// bar that rebalances every few seconds, with the manager's current move in a chip (the strategy
// adapts). Everything is illustrative (labelled as such): no prices, no returns.
// Reduced motion: still line, no rebalancing.

const W = 600; // one period of the market line (viewBox units)
const H = 200;

// Seeded random walk, made periodic (ends where it starts) so two copies side by side loop
// seamlessly; rounded so server and client markup match.
function marketPath(): { line: string; area: string } {
  let s = 11;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const n = 48;
  let y = 0;
  let ys: number[] = [];
  for (let i = 0; i < n; i++) {
    y += (rnd() - 0.5) * 30 + Math.sin(i / 5) * 4;
    ys.push(y);
  }
  const drift = ys[n - 1] - ys[0];
  ys = ys.map((v, i) => v - (drift * i) / (n - 1));
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  const pts: string[] = [];
  for (let rep = 0; rep < 2; rep++) {
    ys.forEach((v, i) => {
      if (rep === 1 && i === 0) return;
      const x = rep * W + (i * W) / (n - 1);
      const py = 24 + ((hi - v) / (hi - lo)) * (H - 48);
      pts.push(`${Math.round(x * 10) / 10},${Math.round(py * 10) / 10}`);
    });
  }
  const line = `M${pts.join(" L")}`;
  return { line, area: `${line} L${2 * W},${H} L0,${H} Z` };
}
const MARKET = marketPath();

const ASSETS = [
  { id: "ETH", color: "#04ff64" },
  { id: "BTC", color: "#3dc486" },
  { id: "SOL", color: "#9fe8c4" },
  { id: "USDC", color: "#e8f5ee" },
] as const;

// Illustrative allocations (sum 100) and the manager move that leads to each.
const PHASES = [
  { weights: [40, 30, 20, 10], move: "Adding exposure" },
  { weights: [30, 25, 10, 35], move: "Reducing risk" },
  { weights: [25, 40, 25, 10], move: "Rotating positions" },
  { weights: [20, 20, 10, 50], move: "Moving to stablecoins" },
] as const;

export default function MarketAdaptCard() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const reduce = useReducedMotion();
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const id = window.setInterval(() => setPhase((p) => (p + 1) % PHASES.length), 3200);
    return () => window.clearInterval(id);
  }, [inView, reduce]);

  const P = PHASES[phase];

  return (
    <div
      ref={ref}
      className="radius-graphic relative flex min-h-[460px] flex-col justify-between gap-8 overflow-hidden bg-[#01563e] px-6 py-[29px] sm:px-8 sm:py-[38px] lg:min-h-[560px] lg:px-10 lg:py-12"
    >
      {/* faint grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-[360px] rounded-full bg-[#04ff64] opacity-[0.12] blur-[90px]" />

      {/* Market */}
      <div className="relative flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-[14px] uppercase tracking-[0.06em] text-white">
            <span className="relative flex size-2">
              {!reduce && <span className="absolute inset-0 animate-ping rounded-full bg-[#04ff64] opacity-70" />}
              <span className="relative size-2 rounded-full bg-[#04ff64]" />
            </span>
            Markets move
          </p>
          <span className="rounded-full bg-black/20 px-3 py-1 text-[12px] uppercase tracking-[0.06em] text-white/70">Illustrative</span>
        </div>
        <div className="relative -mx-6 h-[170px] overflow-hidden sm:-mx-8 sm:h-[200px] lg:-mx-10">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-[200%]" aria-hidden>
            <defs>
              <linearGradient id="dex-market-area" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#04ff64" stopOpacity="0.35" />
                <stop offset="1" stopColor="#04ff64" stopOpacity="0" />
              </linearGradient>
            </defs>
            <motion.g animate={reduce ? undefined : { x: [0, -W] }} transition={{ duration: 18, repeat: Infinity, ease: "linear" }}>
              <path d={MARKET.area} fill="url(#dex-market-area)" />
              <path d={MARKET.line} fill="none" stroke="#04ff64" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </motion.g>
          </svg>
          {/* "now" marker */}
          <div aria-hidden className="absolute inset-y-3 right-[22%] w-px bg-[repeating-linear-gradient(180deg,rgba(255,255,255,0.55)_0_4px,transparent_4px_8px)]" />
          <div aria-hidden className="absolute bottom-0 left-0 top-0 w-16 bg-[linear-gradient(90deg,#01563e,rgba(1,86,62,0))]" />
          <div aria-hidden className="absolute bottom-0 right-0 top-0 w-16 bg-[linear-gradient(270deg,#01563e,rgba(1,86,62,0))]" />
        </div>
      </div>

      {/* Strategy */}
      <div className="relative flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[14px] uppercase tracking-[0.06em] text-white">Strategy adapts</p>
          <div className="relative h-[32px] min-w-[200px]" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={P.move}
                initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}
                transition={{ duration: 0.45, ease: EASE }}
                className="absolute right-0 top-0 flex h-[32px] items-center gap-2 whitespace-nowrap rounded-full bg-[#04ff64] px-4 text-[14px] font-medium text-[#0d0f0f]"
              >
                <span aria-hidden>Manager:</span> {P.move}
              </motion.span>
            </AnimatePresence>
          </div>
        </div>

        {/* allocation bar */}
        <div className="flex h-[64px] w-full gap-[6px] sm:h-[76px]" role="img" aria-label="Illustrative DTF allocation that rebalances over time">
          {ASSETS.map((a, i) => (
            <motion.div
              key={a.id}
              className="flex min-w-0 basis-0 items-end overflow-hidden rounded-[14px] p-3"
              style={{ backgroundColor: a.color }}
              animate={{ flexGrow: P.weights[i] }}
              initial={false}
              transition={{ duration: reduce ? 0 : 1.1, ease: EASE }}
            >
              <span className="truncate text-[13px] font-semibold text-[#0d0f0f] sm:text-[14px]">{a.id}</span>
            </motion.div>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {ASSETS.map((a, i) => (
            <span key={a.id} className="flex items-center gap-2 text-[14px] text-white/80">
              <span className="size-2 rounded-full" style={{ backgroundColor: a.color }} />
              {a.id} <span className="tabular-nums text-white">{P.weights[i]}%</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
