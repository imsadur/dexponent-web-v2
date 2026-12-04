"use client";

import React, { useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { GeistSans } from "geist/font/sans";
import { STRATEGY_MARKETPLACE } from "../../lib/content";
import { APP } from "../../lib/links";
import type { DtfType, LiveStats, LiveStrategy } from "../../lib/dtf-api";
import Letter3DButton from "../ui/Letter3DButton";
import StripeBackground from "./StripeBackground";

const EASE = [0.22, 1, 0.36, 1] as const;
const VIEWPORT = { once: true, margin: "-80px" } as const;
const GREEN = "#3dc486";
const RED = "#fb7185";

const CATEGORY: Record<DtfType, { label: string; className: string }> = {
  Index: { label: "Index", className: "bg-[rgba(16,185,129,0.1)] border-[rgba(16,185,129,0.2)] text-[#6ee7b7]" },
  Perpetual: { label: "Perp", className: "bg-[rgba(6,182,212,0.1)] border-[rgba(6,182,212,0.2)] text-[#67e8f9]" },
  Spot: { label: "Spot", className: "bg-[rgba(168,85,247,0.1)] border-[rgba(168,85,247,0.2)] text-[#d8b4fe]" },
};

const formatPct = (v: number | null) => (v === null ? "--" : `${v >= 0 ? "+" : ""}${v.toFixed(1)}%`);
const pctColor = (v: number | null) => (v === null ? "text-white/60" : v >= 0 ? "text-[#3dc486]" : "text-[#fb7185]");
// $0.58, $4.10, $12.3K, $1.2M
const formatUsd = (v: number | null) => {
  if (v === null) return "--";
  const abs = Math.abs(v);
  if (abs >= 1e9) return `$${(v / 1e9).toFixed(1)}B`;
  if (abs >= 1e6) return `$${(v / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `$${(v / 1e3).toFixed(1)}K`;
  return `$${v.toFixed(2)}`;
};

// DTF share-token image from the API, shown as a rounded tile; the ticker's first letter
// stands in when there is none or it fails to load.
const DtfImage = ({ strategy, spotlight = false }: { strategy: LiveStrategy; spotlight?: boolean }) => {
  const size = spotlight ? 52 : 44;
  const [broken, setBroken] = useState(false);
  const box = "shrink-0 rounded-[12px] border border-white/10";
  if (!strategy.imageUrl || broken) {
    return (
      <span
        aria-hidden
        className={`${box} flex items-center justify-center bg-[#0b2e20] text-[18px] font-semibold text-[#3dc486]`}
        style={{ width: size, height: size }}
      >
        {strategy.ticker.replace("$", "").charAt(0).toUpperCase()}
      </span>
    );
  }
  return (
    <img
      src={strategy.imageUrl}
      alt=""
      aria-hidden
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onError={() => setBroken(true)}
      className={`${box} object-cover`}
      style={{ width: size, height: size }}
    />
  );
};

// Heading words rise out of a clipped line, one after another (DESIGN §8.7).
const RevealHeading = ({ text }: { text: string }) => (
  <motion.h2
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT}
    variants={{ visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}
    // Opt out of the global h1-h4 display font so the heading stays in Geist.
    className="overflow-hidden pb-[0.08em] text-[36px] font-medium leading-[44px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal] sm:text-[48px] sm:leading-[74px]"
  >
    {text.split(" ").map((word, i) => (
      <motion.span
        key={i}
        variants={{
          hidden: { y: "110%", opacity: 0 },
          visible: { y: "0%", opacity: 1, transition: { duration: 0.9, ease: EASE } },
        }}
        className="mr-[0.25em] inline-block last:mr-0"
      >
        {word}
      </motion.span>
    ))}
  </motion.h2>
);

// ---------------------------------------------------------------------------
// Performance chart: smooth line + glow + gradient fill, with a hover read-out.
// ---------------------------------------------------------------------------
const CHART_W = 490;
const CHART_H = 176;
const LINE_W = 424; // Figma: the series ends ~86% across, leaving air on the right
const TOP = 11; // line peaks 11px below the top grid line...
const LOW = 148; // ...and starts 28px above the baseline

function chartPoints(data: number[]) {
  const min = Math.min(...data);
  const range = Math.max(...data) - min || 1;
  const step = LINE_W / (data.length - 1);
  return data.map((v, i) => [i * step, TOP + (LOW - TOP) * (1 - (v - min) / range)] as const);
}

// Catmull-Rom to cubic Bézier, so the line has Figma's soft curve.
function smoothPath(pts: readonly (readonly [number, number])[]) {
  return pts.reduce((d, [x, y], i) => {
    if (i === 0) return `M${x},${y}`;
    const [x0, y0] = pts[i - 2] || pts[i - 1];
    const [x1, y1] = pts[i - 1];
    const [x3, y3] = pts[i + 1] || [x, y];
    const c1 = [x1 + (x - x0) / 6, y1 + (y - y0) / 6];
    const c2 = [x - (x3 - x1) / 6, y - (y3 - y1) / 6];
    return `${d} C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`;
  }, "");
}

const PerformanceChart = ({ strategy }: { strategy: LiveStrategy }) => {
  const reduceMotion = useReducedMotion();
  // Price per share over the window; a flat line while a DTF has no history yet.
  const data = strategy.spark.length >= 2 ? strategy.spark : [1, 1];
  const pts = useMemo(() => chartPoints(data), [data]);
  const line = useMemo(() => smoothPath(pts), [pts]);
  const area = `${line} L${LINE_W},${CHART_H} L0,${CHART_H} Z`;
  const [hover, setHover] = useState<number | null>(null);

  const positive = (strategy.change ?? 0) >= 0;
  const color = positive ? "#34d399" : RED;
  const id = strategy.id;
  const days = strategy.sparkDays;
  // Read-out: return since the start of the window, so "today" equals the window's return.
  const returnAt = (i: number) => (data[i] / data[0] - 1) * 100;
  const daysAgo = (i: number) => Math.round(days - (i * days) / (data.length - 1));

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / ((rect.width * LINE_W) / CHART_W)));
    setHover(Math.round(ratio * (data.length - 1)));
  };

  const active = hover ?? data.length - 1;
  const [ax, ay] = pts[active];
  const left = `${(ax / CHART_W) * 100}%`;
  const top = `${(ay / CHART_H) * 100}%`;

  return (
    <div className="flex w-full flex-col pt-[12px]">
      <div className="relative h-[176px] w-full touch-none" onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
        <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col justify-between opacity-20">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-px w-full border-b border-dashed border-[#475569]" />
          ))}
        </div>

        <svg
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          preserveAspectRatio="none"
          className="absolute inset-0 size-full overflow-visible"
          role="img"
          aria-label={`${strategy.name} ${days}-day performance, ${formatPct(strategy.change)}`}
        >
          <defs>
            <linearGradient id={`fill-${id}`} x1="0" y1={TOP} x2="0" y2={CHART_H} gradientUnits="userSpaceOnUse">
              <stop stopColor={color} stopOpacity="0.25" />
              <stop offset="0.85" stopColor={color} stopOpacity="0" />
            </linearGradient>
            <filter id={`glow-${id}`} x="-10%" y="-30%" width="120%" height="160%">
              <feGaussianBlur stdDeviation="4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <motion.path
            key={`a-${id}`}
            d={area}
            fill={`url(#fill-${id})`}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
          />
          <motion.path
            key={`l-${id}`}
            d={line}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            filter={`url(#glow-${id})`}
            initial={reduceMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.1, ease: EASE }}
          />
        </svg>

        {hover !== null && (
          <div aria-hidden className="pointer-events-none absolute bottom-0 top-0 w-px bg-white/15" style={{ left }} />
        )}
        {/* End / hover point. Plain HTML so it stays round over the stretched SVG. */}
        <span
          aria-hidden
          className="pointer-events-none absolute size-[10px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#0a0d14] transition-[left,top] duration-150 ease-out"
          style={{ left, top, background: color }}
        />
        {hover !== null && (
          <div
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-[calc(100%+12px)] whitespace-nowrap rounded-[6px] border border-white/10 bg-[#0d0f0f]/90 px-[8px] py-[4px] text-[12px] leading-[16px] text-[#e2e8f0]"
            style={{ left: `clamp(48px, ${left}, calc(100% - 48px))`, top }}
          >
            <span className="text-white/50">{daysAgo(hover) === 0 ? "TODAY" : `${daysAgo(hover)}D AGO`}</span>{" "}
            <span className={pctColor(returnAt(hover))}>{formatPct(returnAt(hover))}</span>
          </div>
        )}
      </div>

      <div className="flex justify-between border-t border-white/[0.04] pt-[9px] text-[12px] leading-[16.5px]">
        <span className="text-white/50">{days}D AGO</span>
        <span className="text-white/50">{Math.round(days / 2)}D AGO</span>
        <span style={{ color: positive ? GREEN : RED }}>TODAY ({formatPct(strategy.change)})</span>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Spotlight card (right)
// ---------------------------------------------------------------------------
const Metric = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="flex min-w-0 flex-col gap-[2px]">
    <span className="text-[12px] uppercase leading-[15px] tracking-[0.5px] text-white/60">{label}</span>
    {children}
  </div>
);

const SpotlightCard = ({ strategy }: { strategy: LiveStrategy }) => {
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-[16px] border border-white/[0.08] bg-gradient-to-b from-[#0d0f0f] to-[#07100e] px-[20px] py-[24px] shadow-[0px_0px_50px_-12px_rgba(45,212,191,0.12)] sm:px-[29px] sm:py-[25px]">
      {/* Ambient flares + inner top highlight */}
      <div aria-hidden className="pointer-events-none absolute right-[-96px] top-[-96px] size-[288px] rounded-full bg-[rgba(100,219,164,0.2)] blur-[97px]" />
      <div aria-hidden className="pointer-events-none absolute bottom-[-96px] left-[-96px] size-[240px] rounded-full bg-[rgba(16,185,129,0.05)] blur-[32px]" />
      <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0px_1px_0px_1px_rgba(255,255,255,0.08)]" />

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={strategy.id}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: 0.3, ease: EASE }}
          className="relative flex flex-col gap-[24px]"
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-[8px] text-[12px] font-medium leading-[16px] text-[#3dc486]">
              <span className="live-dot size-[8px] rounded-full bg-[#3dc486]" />
              ACTIVE • BASE
            </span>
            <span className="rounded-[46px] border border-white/5 bg-white/5 px-[11px] py-[5px] text-[12px] uppercase leading-[16.5px] tracking-[1.1px] text-[#6ee7b7]">
              {strategy.type} DTF
            </span>
          </div>

          <div className="flex items-center gap-[16px] pt-[4px]">
            <DtfImage strategy={strategy} spotlight />
            <div className="flex min-w-0 flex-col gap-[2px]">
              <h3 className="truncate text-[20px] font-normal leading-[28px] tracking-[-0.5px] text-white [font-family:inherit] [font-variation-settings:normal]">
                {strategy.name}
              </h3>
              <p className="flex items-center gap-[6px] text-[12px] leading-[16px]">
                <span className="text-[#94a3b8]">Managed by</span>
                <span className="font-medium text-[#e2e8f0]">{strategy.manager}</span>
                <span className="text-[#475569]">•</span>
                <span className="text-[12px] text-[#3dc486]">{strategy.ticker}</span>
              </p>
            </div>
          </div>

          <PerformanceChart strategy={strategy} />

          <div className="grid grid-cols-2 items-start gap-x-[3px] gap-y-[16px] pb-[16px] pt-[16px] sm:grid-cols-[113.5fr_113.5fr_113.5fr_auto] sm:gap-x-[12px]">
            <Metric label="Est. APY">
              <span className={`text-[18px] leading-[28px] tracking-[-0.45px] ${pctColor(strategy.apy)}`}>
                {formatPct(strategy.apy)}
              </span>
            </Metric>
            <Metric label="TVL">
              <span className="text-[18px] leading-[28px] tracking-[-0.45px] text-white">{formatUsd(strategy.tvlUsd)}</span>
            </Metric>
            <Metric label={`${strategy.sparkDays}D Return`}>
              <span className={`text-[18px] leading-[28px] tracking-[-0.45px] ${pctColor(strategy.change)}`}>
                {formatPct(strategy.change)}
              </span>
            </Metric>
            <div className="self-start">
              <Letter3DButton
                href={strategy.href}
                text="Deposit"
                icon="/images/hero/arrow-up-right-ink.svg"
                className="bg-[#3dc486] !flex-none !gap-[5px] !px-[16px]"
                textClassName="text-[#0d0f0f]"
                sizeClassName="h-[40px] w-auto"
                textSizeClassName="text-[14px]"
                iconClassName="size-[15px]"
              />
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Strategy list row (left)
// ---------------------------------------------------------------------------
const StrategyRow = ({ strategy, active, onSelect }: { strategy: LiveStrategy; active: boolean; onSelect: () => void }) => {
  const category = CATEGORY[strategy.type];
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`relative flex w-full items-center justify-between gap-4 p-[16px] text-left transition-colors duration-300 sm:p-[24px] ${
        active ? "bg-[#011912]" : "hover:bg-white/[0.03]"
      }`}
    >
      {active && (
        <motion.span
          layoutId="strategy-active-bar"
          transition={{ type: "spring", stiffness: 380, damping: 34 }}
          className="absolute bottom-0 right-0 top-0 w-[4px] bg-[#3dc486]"
        />
      )}

      <span className="flex min-w-0 items-center gap-[16px]">
        <DtfImage strategy={strategy} />
        <span className="flex min-w-0 flex-col gap-[2px]">
          <span className="flex items-center gap-[8px]">
            <span className="truncate text-[15px] font-semibold leading-[22.5px] tracking-[-0.375px] text-white">
              {strategy.ticker}
            </span>
            {strategy.leverage ? (
              <span className="rounded-[4px] border border-white/10 bg-[#1e293b] px-[7px] py-[3px] text-[12px] font-medium leading-[15px] text-[#cbd5e1]">
                {strategy.leverage}x
              </span>
            ) : null}
            {active && <span className="size-[6px] shrink-0 rounded-full bg-[#2dd4bf]" />}
          </span>
          <span className="truncate text-[12px] leading-[16px] text-[#94a3b8]">
            {strategy.manager} <span className="text-[#475569]">•</span> {strategy.name}
          </span>
        </span>
      </span>

      <span className="flex shrink-0 items-center gap-[16px] sm:gap-[24px]">
        <span className="flex flex-col items-end">
          <span className={`text-[16px] font-semibold leading-[22.5px] tracking-[-0.375px] ${pctColor(strategy.apy)}`}>
            {formatPct(strategy.apy)}
          </span>
          <span className="text-[12px] uppercase leading-[15px] tracking-[0.5px] text-[#94a3b8]">Est. APY</span>
        </span>
        <span className="hidden min-w-[68px] justify-end sm:flex">
          <span className={`rounded-[8px] border px-[11px] py-[5px] text-[12px] font-medium leading-[16.5px] ${category.className}`}>
            {category.label}
          </span>
        </span>
      </span>
    </button>
  );
};

// Live DTFs (top by TVL) and protocol totals come from the client API on the server
// (StrategySection → lib/dtf-api.ts).
export default function StrategyMarketplace({ strategies: rows, stats }: { strategies: LiveStrategy[]; stats: LiveStats }) {
  const [activeId, setActiveId] = useState(rows[0]?.id);
  const active = rows.find((s) => s.id === activeId) || rows[0];
  const statItems = [
    { label: "Total TVL", value: formatUsd(stats.totalTvlUsd), accent: false },
    { label: "Total Volume", value: formatUsd(stats.totalVolumeUsd), accent: true },
  ];

  return (
    <section
      id="strategies"
      className={`${GeistSans.className} relative overflow-hidden bg-[#020a07] py-20 lg:py-[120px]`}
    >
      <StripeBackground />

      <div className="page-container relative flex flex-col gap-[40px]">
        {/* Header */}
        <div className="flex flex-col gap-8 pb-[8px] lg:flex-row lg:items-end lg:gap-[20px]">
          <div className="flex min-w-0 flex-1 flex-col gap-[4px] text-white">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT}
              transition={{ duration: 0.6, ease: EASE }}
              className="text-[16px] uppercase leading-[24px] text-[#3dc486] sm:text-[20px]"
            >
              {STRATEGY_MARKETPLACE.eyebrow}
            </motion.p>
            <div className="flex flex-col gap-[4px]">
              <RevealHeading text={STRATEGY_MARKETPLACE.heading} />
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT}
                transition={{ duration: 0.7, ease: EASE, delay: 0.35 }}
                className="max-w-[680px] text-[16px] font-light leading-[24px] text-white/80 sm:text-[18px] sm:leading-[26px]"
              >
                {STRATEGY_MARKETPLACE.description}
              </motion.p>
            </div>
          </div>

          {/* Global stats */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.7, ease: EASE, delay: 0.5 }}
            className="flex shrink-0 flex-col self-start rounded-[12px] border border-white/40 bg-[rgba(1,33,19,0.7)] p-[21px] lg:self-auto"
          >
            <div className="flex items-center gap-[28px]">
            {statItems.map((stat, i) => (
              <React.Fragment key={stat.label}>
                {i > 0 && <span aria-hidden className="h-[32px] w-px bg-white/10" />}
                <div className="flex flex-col gap-[4px]">
                  <span className="text-[12px] uppercase leading-[16px] tracking-[0.275px] text-white/60">{stat.label}</span>
                  <span className={`text-[20px] font-semibold leading-[28px] ${stat.accent ? "text-[#3dc486]" : "text-white"}`}>
                    {stat.value}
                  </span>
                </div>
              </React.Fragment>
            ))}
            </div>
          </motion.div>
        </div>

        {/* List + spotlight (or a pointer to the app if the API could not be reached) */}
        {!active ? (
          <div className="flex flex-col items-start gap-4 rounded-[12px] border border-white/[0.08] bg-[rgba(1,13,11,0.95)] p-[24px] text-white/70">
            <p className="text-[16px] leading-[24px]">Live strategies are unavailable right now.</p>
            <a href={APP.strategies} className="text-[14px] text-[#3dc486] underline underline-offset-4">
              Browse DTFs in the app
            </a>
          </div>
        ) : (
        <div className="grid grid-cols-1 items-start gap-[24px] lg:grid-cols-[780fr_548fr] lg:gap-[32px]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.7, ease: EASE }}
            className="flex flex-col overflow-hidden rounded-[12px] border border-white/[0.08] bg-[rgba(1,13,11,0.95)]"
          >
            <div className="flex items-center justify-between px-[16px] py-[16px] text-[12px] uppercase leading-[16px] tracking-[0.6px] text-white/60 sm:px-[20px]">
              <span>DTF &amp; Lead</span>
              <span className="text-right">APY &amp; Category</span>
            </div>
            <motion.ul
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
              variants={{ visible: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } } }}
              className="divide-y divide-white/[0.06] border-t border-white/[0.06]"
            >
              {rows.map((s) => (
                <motion.li
                  key={s.id}
                  variants={{
                    hidden: { opacity: 0, y: 10 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
                  }}
                >
                  <StrategyRow strategy={s} active={s.id === active.id} onSelect={() => setActiveId(s.id)} />
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.7, ease: EASE, delay: 0.15 }}
          >
            <SpotlightCard strategy={active} />
          </motion.div>
        </div>
        )}
      </div>
    </section>
  );
}
