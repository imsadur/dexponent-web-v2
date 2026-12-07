"use client";

import React from "react";
import { motion } from "framer-motion";
import { EASE } from "../ui/SectionHeading";
import { Chip, CYAN, G, MINT, MUTED, PURPLE, TEXT, loopT } from "./graphicKit";

// Animated graphics for the "Built for people like you" persona tabs, one per persona: drawn on a
// 400 × 280 grid and shown cropped to the 360 × 240 frame, so the frame edge is the graphic edge.
// They show the idea, never performance: no prices, returns or real figures, and the charts are
// marked Illustrative. PersonaTabs mounts a graphic once the panel is on screen and
// again on every tab switch, so the entrance plays each time; play = false (reduced motion) skips
// the looping motion.

type P = { play: boolean };

const inV = (delay: number, from: { x?: number; y?: number; scale?: number } = { y: 8 }) => ({
  initial: { opacity: 0, ...from },
  animate: { opacity: 1, x: 0, y: 0, scale: 1 },
  transition: { duration: 0.55, ease: EASE, delay },
});

const draw = (delay: number, duration = 1.2) => ({
  initial: { pathLength: 0 },
  animate: { pathLength: 1 },
  transition: { duration, ease: EASE, delay },
});

function Frame({ x = 20, y = 20, w = 360, h = 240 }: { x?: number; y?: number; w?: number; h?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx="11" fill="rgba(255,255,255,0.035)" />;
}

function Svg({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <svg viewBox="20 20 360 240" className="size-full" role="img" aria-label={label}>
      {children}
    </svg>
  );
}

// Everyday Trader: the chart you already watch; candles print, a scan line sweeps, buy and
// take-profit marks light up where the strategy acts.
const CANDLES = [
  { o: 214, c: 196, h: 186, l: 224 },
  { o: 196, c: 206, h: 188, l: 214 },
  { o: 206, c: 176, h: 166, l: 212 },
  { o: 176, c: 186, h: 170, l: 198 },
  { o: 186, c: 156, h: 146, l: 192 },
  { o: 156, c: 166, h: 150, l: 176 },
  { o: 166, c: 134, h: 124, l: 172 },
  { o: 134, c: 142, h: 126, l: 152 },
  { o: 142, c: 112, h: 100, l: 148 },
];
export function TraderGraphic({ play }: P) {
  return (
    <Svg label="A price chart with your strategy's buy and take-profit marks">
      <Frame />
      <text x="40" y="52" fontSize="12" fontWeight="600" fill={TEXT}>
        BTC / USDC · 4H
      </text>
      <Chip x={316} y={48} text="Your strategy" color={MINT} w={96} />
      {[96, 146, 196, 236].map((y) => (
        <line key={y} x1="40" y1={y} x2="360" y2={y} stroke="rgba(255,255,255,.06)" />
      ))}
      {CANDLES.map((k, i) => {
        const x = 64 + i * 34;
        const up = k.c < k.o;
        const col = up ? G : "#ff8fb1";
        const top = Math.min(k.o, k.c);
        return (
          <motion.g key={i} {...inV(0.15 + 0.09 * i)}>
            <line x1={x} y1={k.h} x2={x} y2={k.l} stroke={col} strokeWidth="1.4" strokeOpacity="0.8" />
            <rect x={x - 8} y={top} width="16" height={Math.max(4, Math.abs(k.o - k.c))} rx="2" fill={col} fillOpacity={up ? 0.85 : 0.65} />
          </motion.g>
        );
      })}
      {/* scan line */}
      <motion.line
        y1="70"
        y2="246"
        stroke={MINT}
        strokeOpacity="0.35"
        strokeDasharray="3 4"
        initial={{ x1: 48, x2: 48 }}
        animate={play ? { x1: [48, 352], x2: [48, 352] } : { x1: 336, x2: 336 }}
        transition={play ? { duration: 4.5, repeat: Infinity, ease: "linear" } : { duration: 0 }}
      />
      <motion.g {...inV(1)}>
        <motion.g animate={play ? { opacity: [0.55, 1, 0.55] } : undefined} transition={loopT(2.2)}>
          <circle cx="132" cy="214" r="4.5" fill={G} />
          <Chip x={132} y={240} text="Buy" color={G} w={44} />
        </motion.g>
        <motion.g animate={play ? { opacity: [0.55, 1, 0.55] } : undefined} transition={loopT(2.2, { delay: 1.1 })}>
          <circle cx="336" cy="100" r="4.5" fill={PURPLE} />
          <Chip x={300} y={80} text="Take profit" color={PURPLE} w={84} />
        </motion.g>
      </motion.g>
    </Svg>
  );
}

// DeFi Explorer: the protocols you know (lending, LP pools, staking) route into one DTF.
const NODES = [
  { x: 92, y: 66, label: "Lending" },
  { x: 72, y: 138, label: "LP pool" },
  { x: 92, y: 206, label: "Staking" },
];
const HUB = { x: 290, y: 138 };
export function ExplorerGraphic({ play }: P) {
  return (
    <Svg label="Lending, LP pool and staking routes flowing into your DTF">
      <Frame />
      {NODES.map((n, i) => {
        const d = `M${n.x + 24} ${n.y} C ${n.x + 110} ${n.y}, ${HUB.x - 110} ${HUB.y}, ${HUB.x - 40} ${HUB.y}`;
        return (
          <g key={n.label}>
            <motion.path d={d} fill="none" stroke={G} strokeOpacity="0.45" strokeDasharray="3 5" {...draw(0.3 + 0.15 * i, 0.9)} />
            {[0, 1].map((k) => (
              <motion.circle
                key={k}
                r="3.5"
                fill={MINT}
                style={{ offsetPath: `path("${d}")` }}
                initial={{ opacity: 0 }}
                animate={play ? { offsetDistance: ["0%", "100%"], opacity: [0, 1, 1, 0] } : { opacity: 0 }}
                transition={loopT(2, { ease: "easeInOut", delay: 0.9 + 0.35 * i + k, repeatDelay: 0.3 })}
              />
            ))}
            <motion.g {...inV(0.1 + 0.12 * i, { scale: 0.6 })} style={{ originX: `${n.x}px`, originY: `${n.y}px` }}>
              <circle cx={n.x} cy={n.y} r="22" fill="#0c261b" stroke={i === 1 ? CYAN : G} strokeOpacity="0.9" strokeWidth="1.4" />
              <circle cx={n.x} cy={n.y} r="7" fill={i === 1 ? CYAN : G} fillOpacity="0.85" />
              <text x={n.x} y={n.y + 38} textAnchor="middle" fontSize="11" fontWeight="600" fill={MUTED}>
                {n.label}
              </text>
            </motion.g>
          </g>
        );
      })}
      <motion.circle
        cx={HUB.x}
        cy={HUB.y}
        fill="none"
        stroke={G}
        strokeOpacity="0.35"
        initial={{ r: 46, opacity: 0.6 }}
        animate={play ? { r: [42, 58, 42], opacity: [0.6, 0, 0.6] } : { r: 46, opacity: 0.6 }}
        transition={play ? loopT(2.4) : { duration: 0.3 }}
      />
      <motion.g {...inV(0.55, { scale: 0.7 })} style={{ originX: `${HUB.x}px`, originY: `${HUB.y}px` }}>
        <circle cx={HUB.x} cy={HUB.y} r="40" fill="#0c261b" stroke={G} strokeWidth="1.8" />
        <text x={HUB.x} y={HUB.y - 3} textAnchor="middle" fontSize="13" fontWeight="600" fill={TEXT}>
          Your
        </text>
        <text x={HUB.x} y={HUB.y + 13} textAnchor="middle" fontSize="13" fontWeight="600" fill={TEXT}>
          DTF
        </text>
      </motion.g>
      <Chip x={300} y={232} text="One strategy" color={MINT} w={96} />
    </Svg>
  );
}

// Crypto Creator: your market post; followers join one by one and subscribe to your DTF.
const FOLLOWERS = [
  { y: 56, c: MINT, i: "A" },
  { y: 106, c: PURPLE, i: "K" },
  { y: 156, c: CYAN, i: "M" },
  { y: 206, c: G, i: "R" },
];
export function CreatorGraphic({ play }: P) {
  return (
    <Svg label="Your market post, with followers subscribing to your DTF">
      <Frame />
      {/* the post */}
      <motion.g {...inV(0.1, { y: 12 })}>
        <rect x="40" y="44" width="196" height="132" rx="14" fill="rgba(255,255,255,0.05)" />
        <circle cx="64" cy="68" r="11" fill={G} />
        <text x="64" y="72" textAnchor="middle" fontSize="10" fontWeight="700" fill="#04100b">
          You
        </text>
        <rect x="82" y="61" width="74" height="6" rx="3" fill="rgba(255,255,255,0.5)" />
        <rect x="82" y="72" width="48" height="5" rx="2.5" fill="rgba(255,255,255,0.2)" />
        <rect x="54" y="94" width="168" height="5" rx="2.5" fill="rgba(255,255,255,0.22)" />
        <rect x="54" y="105" width="136" height="5" rx="2.5" fill="rgba(255,255,255,0.22)" />
        <motion.path d="M56 160 L86 150 L110 154 L138 136 L162 140 L190 122 L220 116" fill="none" stroke={MINT} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...draw(0.5, 1)} />
      </motion.g>
      {/* your DTF pill */}
      <motion.g {...inV(0.45)}>
        <rect x="74" y="206" width="128" height="40" rx="20" fill="#0c261b" stroke={G} strokeWidth="1.6" />
        <text x="138" y="231" textAnchor="middle" fontSize="13" fontWeight="600" fill={TEXT}>
          Your DTF
        </text>
      </motion.g>
      {/* followers join */}
      {FOLLOWERS.map((f, i) => {
        const d = `M${306} ${f.y} C 260 ${f.y}, 250 226, 204 226`;
        return (
          <g key={f.i}>
            <motion.path d={d} fill="none" stroke={f.c} strokeOpacity="0.35" strokeDasharray="3 5" {...draw(0.8 + 0.25 * i, 0.7)} />
            <motion.circle
              r="3"
              fill={f.c}
              style={{ offsetPath: `path("${d}")` }}
              initial={{ opacity: 0 }}
              animate={play ? { offsetDistance: ["0%", "100%"], opacity: [0, 1, 1, 0] } : { opacity: 0 }}
              transition={loopT(1.8, { delay: 1.4 + 0.4 * i, repeatDelay: 0.8 })}
            />
            <motion.g {...inV(0.7 + 0.25 * i, { x: 16 })}>
              <circle cx="326" cy={f.y} r="16" fill={`${f.c}22`} stroke={f.c} strokeOpacity="0.85" strokeWidth="1.3" />
              <text x="326" y={f.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={TEXT}>
                {f.i}
              </text>
            </motion.g>
          </g>
        );
      })}
      <motion.g {...inV(1.9)}>
        <motion.g animate={play ? { opacity: [0.6, 1, 0.6] } : undefined} transition={loopT(2.4)}>
          <Chip x={316} y={240} text="Subscribed" color={MINT} w={84} />
        </motion.g>
      </motion.g>
    </Svg>
  );
}

// Strategy Builder: rules typed line by line in an editor, then a simulated backtest line.
const CODE = [
  { t: "strategy = Momentum(lookback=20)", c: TEXT },
  { t: "if signal.cross_up(): buy(0.25)", c: MINT },
  { t: "if drawdown > max_dd: reduce()", c: PURPLE },
  { t: "deploy(dtf, network=\"base\")", c: CYAN },
];
export function BuilderGraphic({ play }: P) {
  return (
    <Svg label="Strategy rules in a code editor and a simulated backtest">
      <Frame x={20} y={20} w={360} h={160} />
      {["#ff8fb1", "#ffd36b", G].map((c, i) => (
        <circle key={c} cx={40 + i * 14} cy="40" r="4.5" fill={c} fillOpacity="0.8" />
      ))}
      <text x="360" y="44" textAnchor="end" fontSize="11" fill={MUTED}>
        strategy.py
      </text>
      {CODE.map((l, i) => (
        <motion.g key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, ease: EASE, delay: 0.3 + 0.45 * i }}>
          <text x="40" y={76 + i * 26} fontSize="11" fill="rgba(255,255,255,0.3)" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
            {i + 1}
          </text>
          <text x="60" y={76 + i * 26} fontSize="12.5" fill={l.c} fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
            {l.t}
          </text>
        </motion.g>
      ))}
      <motion.rect
        x="262"
        y="143"
        width="8"
        height="15"
        rx="1"
        fill={MINT}
        initial={{ opacity: 0 }}
        animate={play ? { opacity: [0, 1, 0] } : { opacity: 1 }}
        transition={play ? { duration: 1, repeat: Infinity, ease: "linear", delay: 2.1 } : { duration: 0 }}
      />
      {/* backtest */}
      <Frame x={20} y={196} w={360} h={64} />
      <text x="40" y="218" fontSize="11" fontWeight="600" fill={TEXT}>
        Backtest
      </text>
      <text x="360" y="218" textAnchor="end" fontSize="10" fill={MUTED}>
        Simulated
      </text>
      <motion.path d="M40 252 L80 248 L112 250 L150 243 L186 245 L226 238 L262 240 L300 233 L340 231 L360 228" fill="none" stroke={G} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...draw(2.1, 1.3)} />
    </Svg>
  );
}

// Long-Term Investor: a conviction basket (donut) held and rebalanced over years.
const SLICES = [
  { share: 0.45, c: G, label: "BTC" },
  { share: 0.33, c: PURPLE, label: "ETH" },
  { share: 0.22, c: CYAN, label: "SOL" },
];
const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p = (a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
};
export function InvestorGraphic({ play }: P) {
  let start = -Math.PI / 2;
  const gap = 0.06;
  return (
    <Svg label="A BTC, ETH and SOL basket held and rebalanced over years">
      <Frame />
      <motion.g animate={play ? { rotate: [0, 6, 0] } : undefined} transition={loopT(6)} style={{ originX: "120px", originY: "140px" }}>
        {SLICES.map((s, i) => {
          const a0 = start + gap / 2;
          const a1 = start + s.share * Math.PI * 2 - gap / 2;
          start += s.share * Math.PI * 2;
          return <motion.path key={s.label} d={arc(120, 140, 62, a0, a1)} fill="none" stroke={s.c} strokeWidth="18" strokeLinecap="butt" {...draw(0.2 + 0.35 * i, 0.6)} />;
        })}
      </motion.g>
      <text x="120" y="137" textAnchor="middle" fontSize="12" fontWeight="600" fill={TEXT}>
        Your
      </text>
      <text x="120" y="153" textAnchor="middle" fontSize="12" fontWeight="600" fill={TEXT}>
        thesis
      </text>
      {SLICES.map((s, i) => (
        <motion.g key={s.label} {...inV(0.4 + 0.2 * i)}>
          <circle cx={70 + i * 50} cy="236" r="4.5" fill={s.c} />
          <text x={80 + i * 50} y="240" fontSize="11" fontWeight="600" fill={MUTED}>
            {s.label}
          </text>
        </motion.g>
      ))}
      {/* long horizon */}
      {[90, 140, 190].map((y) => (
        <line key={y} x1="222" y1={y} x2="360" y2={y} stroke="rgba(255,255,255,.06)" />
      ))}
      <motion.path d="M222 200 C 246 196, 258 182, 276 178 S 304 156, 320 150 S 344 118, 360 104" fill="none" stroke={MINT} strokeWidth="2.2" strokeLinecap="round" {...draw(1.2, 1.4)} />
      {[
        { x: 276, y: 178 },
        { x: 320, y: 150 },
      ].map((d, i) => (
        <motion.g key={i} {...inV(1.8 + 0.3 * i)}>
          <motion.circle cx={d.x} cy={d.y} r="4" fill={PURPLE} animate={play ? { r: [4, 6, 4] } : undefined} transition={loopT(2.2, { delay: i })} />
        </motion.g>
      ))}
      {["Y1", "Y2", "Y3"].map((t, i) => (
        <text key={t} x={240 + i * 54} y="222" textAnchor="middle" fontSize="10" fill={MUTED}>
          {t}
        </text>
      ))}
      <Chip x={292} y={56} text="Hold & rebalance" color={PURPLE} w={116} />
      <text x="360" y="252" textAnchor="end" fontSize="10" fill={MUTED}>
        Illustrative
      </text>
    </Svg>
  );
}

// Aspiring Fund Manager: launch day, then the track record builds month by month.
const BARS = [10, 16, 14, 22, 26, 24, 34, 40, 38, 50, 58, 66];
const MILESTONES = [
  { x: 52, label: "Launch" },
  { x: 152, label: "First LPs" },
  { x: 252, label: "Track record" },
  { x: 348, label: "Growing" },
];
export function AspiringGraphic({ play }: P) {
  return (
    <Svg label="Your fund's track record building month by month after launch">
      <Frame />
      <text x="40" y="52" fontSize="12" fontWeight="600" fill={TEXT}>
        Your fund
      </text>
      <motion.g {...inV(0.2, { scale: 0.8 })}>
        <Chip x={312} y={48} text="Fund launched" color={MINT} w={100} />
      </motion.g>
      {BARS.map((h, i) => {
        const x = 46 + i * 26;
        const height = h * 1.7;
        return (
          <motion.rect
            key={i}
            x={x}
            width="16"
            rx="3"
            fill={i === BARS.length - 1 ? MINT : G}
            fillOpacity={0.35 + (i / BARS.length) * 0.55}
            initial={{ y: 192, height: 0 }}
            animate={{ y: 192 - height, height }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.3 + 0.09 * i }}
          />
        );
      })}
      <line x1="40" y1="206" x2="360" y2="206" stroke="rgba(255,255,255,.15)" />
      {MILESTONES.map((m, i) => (
        <g key={m.label}>
          <motion.g {...inV(0.4 + 0.2 * i)}>
            <motion.circle
              cx={m.x}
              cy="206"
              r="5"
              fill="#0c261b"
              stroke={G}
              strokeWidth="1.6"
              animate={play ? { fill: ["#0c261b", G, "#0c261b"] } : undefined}
              transition={loopT(4, { delay: i })}
            />
          </motion.g>
          <motion.text x={m.x} y="228" textAnchor={i === 0 ? "start" : i === MILESTONES.length - 1 ? "end" : "middle"} dx={i === 0 ? -6 : i === MILESTONES.length - 1 ? 6 : 0} fontSize="11" fontWeight="600" fill={MUTED} {...inV(0.5 + 0.2 * i)}>
            {m.label}
          </motion.text>
        </g>
      ))}
      <text x="360" y="250" textAnchor="end" fontSize="10" fill={MUTED}>
        Illustrative
      </text>
    </Svg>
  );
}

export const PERSONA_GRAPHICS = [TraderGraphic, ExplorerGraphic, CreatorGraphic, BuilderGraphic, InvestorGraphic, AspiringGraphic] as const;
