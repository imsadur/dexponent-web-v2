"use client";

import { motion } from "framer-motion";
import { PROTOCOL } from "../../lib/content";
import { EASE, fadeUp } from "../../components/ui/SectionHeading";
import ScrollStepsSection from "../../components/sections/ScrollStepsSection";
import { BLUE, CYAN, Chip, G, MINT, MUTED, PINK, PURPLE, TEXT, loopT } from "../../components/sections/graphicKit";

// "How DTFs work": the shared sticky-title / scrolling-cards section over the pinned hex-circuit
// pattern, with an animated graphic per step (lifecycle, performance, composability, shares).

// 1 · Lifecycle: the manager configures the vault, LP capital goes in, shares come out.
function LifecycleGraphic({ play }: { play: boolean }) {
  return (
    <svg viewBox="0 0 400 160" className="size-full">
      <path d="M92 80 H162" stroke="rgba(255,255,255,.25)" strokeDasharray="4 5" />
      <path d="M238 80 H308" stroke="rgba(255,255,255,.25)" strokeDasharray="4 5" />
      {/* manager: sliders */}
      <rect x="34" y="52" width="58" height="56" rx="12" fill={`${PURPLE}14`} stroke={PURPLE} strokeOpacity="0.7" />
      {[66, 80, 94].map((y, i) => (
        <g key={y}>
          <line x1="46" y1={y} x2="80" y2={y} stroke={PURPLE} strokeOpacity="0.4" strokeWidth="2" strokeLinecap="round" />
          <motion.circle cy={y} r="3.5" fill={PURPLE} initial={{ cx: 60 }} animate={play ? { cx: [52 + i * 6, 74 - i * 4, 52 + i * 6] } : { cx: 60 }} transition={loopT(3 + i * 0.4)} />
        </g>
      ))}
      <text x="63" y="128" textAnchor="middle" fontSize="11" fill={MUTED}>Manager</text>
      {/* vault */}
      <motion.circle cx="200" cy="80" fill="none" stroke={G} strokeOpacity="0.3" initial={{ r: 42, opacity: 0.6 }} animate={play ? { r: [38, 50, 38], opacity: [0.6, 0, 0.6] } : { r: 42, opacity: 0.6 }} transition={play ? loopT(2.4) : { duration: 0.3 }} />
      <circle cx="200" cy="80" r="32" fill="#0c261b" stroke={G} strokeWidth="1.6" />
      <text x="200" y="84" textAnchor="middle" fontSize="12" fontWeight="600" fill={TEXT}>DTF vault</text>
      {/* LP */}
      <circle cx="336" cy="80" r="24" fill={`${MINT}14`} stroke={MINT} strokeWidth="1.4" />
      <text x="336" y="84" textAnchor="middle" fontSize="11" fontWeight="600" fill={MINT}>LP</text>
      <text x="336" y="128" textAnchor="middle" fontSize="11" fill={MUTED}>Shares</text>
      {/* config pulse, deposit in, shares out */}
      <motion.circle cy="80" r="4" fill={PURPLE} initial={{ cx: 92, opacity: 0 }} animate={play ? { cx: [92, 166], opacity: [0, 1, 0] } : { opacity: 0 }} transition={loopT(1.8, { repeatDelay: 1.2 })} />
      <motion.g initial={{ opacity: 0 }} animate={play ? { x: [0, -76], opacity: [0, 1, 1, 0] } : { opacity: 0 }} transition={loopT(2, { repeatDelay: 1, delay: 0.6 })}>
        <circle cx="310" cy="80" r="8" fill="#2775ca" />
        <text x="310" y="84" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">$</text>
      </motion.g>
      <motion.rect y="72" width="16" height="16" rx="4" fill={MINT} initial={{ x: 232, opacity: 0 }} animate={play ? { x: [232, 300], opacity: [0, 1, 1, 0] } : { opacity: 0 }} transition={loopT(2, { repeatDelay: 1, delay: 1.8 })} />
    </svg>
  );
}

// 2 · Performance tracking: an illustrative NAV line draws in, a marker rides it.
const NAV = "M24 118 L64 104 L100 110 L136 88 L172 94 L208 70 L244 78 L280 56 L316 64 L352 42 L376 46";
function PerformanceGraphic({ play }: { play: boolean }) {
  return (
    <svg viewBox="0 0 400 160" className="size-full">
      {[40, 80, 120].map((y) => (
        <line key={y} x1="24" y1={y} x2="376" y2={y} stroke="rgba(255,255,255,.06)" />
      ))}
      <defs>
        <linearGradient id="dex-nav-area" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={G} stopOpacity="0.3" />
          <stop offset="1" stopColor={G} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${NAV} L376 140 L24 140 Z`} fill="url(#dex-nav-area)" />
      <motion.path d={NAV} fill="none" stroke={G} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: EASE }} />
      <motion.circle
        r="5"
        fill={MINT}
        style={{ filter: `drop-shadow(0 0 6px ${MINT})`, offsetPath: `path("${NAV}")` }}
        initial={{ offsetDistance: "100%" }}
        animate={play ? { offsetDistance: ["0%", "100%"] } : { offsetDistance: "100%" }}
        transition={play ? { duration: 5, repeat: Infinity, ease: "linear" } : { duration: 0 }}
      />
      <Chip x={74} y={30} text="NAV" color={G} w={52} />
      <Chip x={166} y={30} text="Share value" color={MINT} w={88} />
      <text x="376" y="154" textAnchor="end" fontSize="10" fill={MUTED}>Illustrative</text>
    </svg>
  );
}

// 3 · Composability: the DTF wired to live integrations; the expansion assets dashed and dim.
function ComposabilityGraphic({ play }: { play: boolean }) {
  const live = [
    { x: 80, y: 40, label: "Trading", c: CYAN, w: 74 },
    { x: 80, y: 120, label: "Hyperliquid", c: BLUE, w: 88 },
  ];
  const next = [
    { x: 330, y: 32, label: "Stocks" },
    { x: 330, y: 80, label: "Bonds" },
    { x: 330, y: 128, label: "Gold" },
  ];
  return (
    <svg viewBox="0 0 400 160" className="size-full">
      {live.map((n, i) => {
        const d = `M${n.x + n.w / 2} ${n.y} C 160 ${n.y}, 160 80, 176 80`;
        return (
          <g key={n.label}>
            <path d={d} fill="none" stroke={n.c} strokeOpacity="0.55" strokeWidth="1.4" />
            <motion.circle
              r="3.5"
              fill={n.c}
              style={{ offsetPath: `path("${d}")` }}
              initial={{ opacity: 0 }}
              animate={play ? { offsetDistance: ["0%", "100%"], opacity: [0, 1, 0] } : { opacity: 0 }}
              transition={loopT(1.8, { delay: i * 0.9, repeatDelay: 0.4 })}
            />
            <Chip x={n.x} y={n.y} text={n.label} color={n.c} w={n.w} />
          </g>
        );
      })}
      {next.map((n) => (
        <g key={n.label} opacity="0.55">
          <path d={`M224 80 C 250 80, 250 ${n.y}, ${n.x - 32} ${n.y}`} fill="none" stroke="rgba(255,255,255,.35)" strokeDasharray="3 5" />
          <Chip x={n.x} y={n.y} text={n.label} color="rgba(255,255,255,.5)" w={64} />
        </g>
      ))}
      <motion.rect x="176" y="56" width="48" height="48" rx="12" fill="#0c261b" stroke={G} strokeWidth="1.6" animate={play ? { scale: [1, 1.06, 1] } : undefined} style={{ originX: 0.5, originY: 0.5 }} transition={loopT(2.4)} />
      <text x="200" y="84" textAnchor="middle" fontSize="12" fontWeight="700" fill={TEXT}>DTF</text>
      <text x="380" y="156" textAnchor="end" fontSize="10" fill={MUTED}>Expansion vision</text>
    </svg>
  );
}

// 4 · DTF shares: a share's value is not fixed; fees, market moves and liquidity nudge it.
function SharesGraphic({ play }: { play: boolean }) {
  const factors = [
    { label: "Fees", c: PINK, w: 60 },
    { label: "Market", c: CYAN, w: 68 },
    { label: "Liquidity", c: PURPLE, w: 78 },
  ];
  return (
    <svg viewBox="0 0 400 160" className="size-full">
      <circle cx="84" cy="80" r="44" fill="none" stroke={MINT} strokeOpacity="0.25" strokeDasharray="3 6" />
      <circle cx="84" cy="80" r="32" fill={`${MINT}16`} stroke={MINT} strokeWidth="1.6" />
      <text x="84" y="84" textAnchor="middle" fontSize="12" fontWeight="700" fill={MINT}>Share</text>
      <text x="160" y="46" fontSize="11" fill={MUTED}>Share value (not fixed)</text>
      <rect x="160" y="56" width="216" height="10" rx="5" fill="rgba(255,255,255,.06)" />
      <motion.rect x="160" y="56" height="10" rx="5" fill={G} initial={{ width: 132 }} animate={play ? { width: [120, 160, 104, 146, 120] } : { width: 132 }} transition={loopT(6)} />
      {factors.map((f, i) => (
        <motion.g key={f.label} initial={{ opacity: 0.45 }} animate={play ? { opacity: [0.45, 1, 0.45] } : { opacity: 1 }} transition={loopT(2.4, { delay: i * 0.8 })}>
          <Chip x={192 + i * 86} y={106} text={f.label} color={f.c} w={f.w} />
        </motion.g>
      ))}
    </svg>
  );
}

const STEP_GRAPHICS = [LifecycleGraphic, PerformanceGraphic, ComposabilityGraphic, SharesGraphic];

export default function HowDtfsWork() {
  const H = PROTOCOL.howItWorks;
  return (
    <ScrollStepsSection
      id="how-dtfs-work-heading"
      eyebrow={H.eyebrow}
      headingLines={["Strategies", "expressed as code."]}
      pattern="/images/protocol/hex-circuit.svg"
      intro={
        <motion.p {...fadeUp(0.3)} className="text-[16px] font-light leading-[26px] text-white/75 sm:text-[18px] sm:leading-[28px]">
          From a manager&apos;s configuration to the shares an LP holds: how a DTF is set up, tracked and valued.
        </motion.p>
      }
      steps={H.items.map((item, i) => ({ title: item.title, body: item.body, Graphic: STEP_GRAPHICS[i] ?? LifecycleGraphic }))}
    />
  );
}
