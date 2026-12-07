"use client";

import React, { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { BLUE, CYAN, Chip, G, MINT, PINK, PURPLE, loopT } from "../../components/sections/graphicKit";
import { PROTOCOL } from "../../lib/content";
import { EASE } from "../../components/ui/SectionHeading";

// "What a DTF gives you": four alternating feature rows (copy | stage, then stage | copy, ...).
// Each stage (dark green, faint grid, soft glow) holds an animated SVG graphic for its idea. Graphics start when the card enters and loop gently; reduced motion
// shows their resting frame.

// 1 · Composability: strategy layers that breathe apart and back together.
function StackGraphic({ play }: { play: boolean }) {
  const layers = [
    { y: 76, c: PURPLE, label: "Spot", dy: -12 },
    { y: 112, c: G, label: "Index", dy: 0 },
    { y: 148, c: CYAN, label: "Perp", dy: 12 },
  ];
  return (
    <svg viewBox="0 0 400 220" className="size-full">
      <g transform="translate(-36 0)">
      {layers.map((l, i) => (
        <motion.g key={l.label} animate={play ? { y: [0, l.dy, 0] } : undefined} transition={loopT(3.6, { delay: 0.2 })}>
          <path d={`M95 ${l.y} L200 ${l.y - 32} L305 ${l.y} L200 ${l.y + 32} Z`} fill={`${l.c}22`} stroke={l.c} strokeWidth="1.5" />
          <path d={`M95 ${l.y} L95 ${l.y + 8} L200 ${l.y + 40} L305 ${l.y + 8} L305 ${l.y}`} fill="none" stroke={l.c} strokeOpacity="0.45" strokeWidth="1.2" />
          <motion.circle
            cx={200}
            cy={l.y}
            r="4"
            fill={l.c}
            animate={play ? { opacity: [0.4, 1, 0.4] } : undefined}
            transition={loopT(1.8, { delay: i * 0.3 })}
          />
          <Chip x={345} y={l.y} text={l.label} color={l.c} w={62} />
        </motion.g>
      ))}
      </g>
    </svg>
  );
}

// 2 · Ownership: USDC flows wallet → vault, shares flow vault → you.
function OwnershipGraphic({ play }: { play: boolean }) {
  return (
    <svg viewBox="0 0 400 220" className="size-full">
      <path d="M86 110 H170" stroke="rgba(255,255,255,.25)" strokeDasharray="4 5" />
      <path d="M230 110 H314" stroke="rgba(255,255,255,.25)" strokeDasharray="4 5" />
      {/* wallet */}
      <rect x="38" y="86" width="52" height="48" rx="10" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.4)" />
      <rect x="66" y="102" width="24" height="16" rx="5" fill="none" stroke="rgba(255,255,255,.4)" />
      <text x="64" y="156" textAnchor="middle" fontSize="11" fill="#8fb3a2">Wallet</text>
      {/* vault */}
      <motion.circle cx="200" cy="110" fill="none" stroke={G} strokeOpacity="0.25" initial={{ r: 44, opacity: 0.6 }} animate={play ? { r: [40, 50, 40], opacity: [0.6, 0, 0.6] } : { r: 44, opacity: 0.6 }} transition={play ? loopT(2.4) : { duration: 0.4 }} />
      <circle cx="200" cy="110" r="32" fill="#0c261b" stroke={G} strokeWidth="1.6" />
      <text x="200" y="114" textAnchor="middle" fontSize="12" fontWeight="600" fill="#e4f6ec">Vault</text>
      {/* you / shares */}
      <circle cx="340" cy="110" r="22" fill={`${MINT}18`} stroke={MINT} strokeWidth="1.4" />
      <text x="340" y="114" textAnchor="middle" fontSize="11" fontWeight="600" fill={MINT}>You</text>
      <text x="340" y="150" textAnchor="middle" fontSize="11" fill="#8fb3a2">DTF shares</text>
      {/* moving tokens */}
      <motion.g animate={play ? { x: [0, 92], opacity: [0, 1, 1, 0] } : { opacity: 0 }} transition={loopT(2.2, { ease: "easeInOut", repeatDelay: 0.8 })}>
        <circle cx="86" cy="110" r="9" fill="#2775ca" />
        <text x="86" y="114" textAnchor="middle" fontSize="10" fontWeight="700" fill="#fff">$</text>
      </motion.g>
      <motion.g animate={play ? { x: [0, 84], opacity: [0, 1, 1, 0] } : { opacity: 0 }} transition={loopT(2.2, { ease: "easeInOut", repeatDelay: 0.8, delay: 1.5 })}>
        <rect x="222" y="101" width="18" height="18" rx="5" fill={MINT} />
      </motion.g>
      <Chip x={128} y={84} text="USDC" color="#2775ca" w={56} />
      <Chip x={272} y={84} text="Shares" color={MINT} w={62} />
    </svg>
  );
}

// 3 · Base beta: Base and Hyperliquid linked, pulses travelling between them.
function NetworkGraphic({ play }: { play: boolean }) {
  // points on the arc from Base (110,130) to Hyperliquid (290,130), peak at y=50
  const pts = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return { x: 110 + 180 * t, y: 130 - 4 * 80 * t * (1 - t) };
  });
  const xs = pts.map((p) => Math.round(p.x * 10) / 10), ys = pts.map((p) => Math.round(p.y * 10) / 10);
  return (
    <svg viewBox="0 0 400 220" className="size-full">
      <path d="M110 130 Q200 -30 290 130" fill="none" stroke="rgba(255,255,255,.22)" strokeDasharray="4 5" />
      {/* Base */}
      <motion.g style={{ originX: "110px", originY: "130px" }} animate={play ? { rotate: 360 } : undefined} transition={{ duration: 10, repeat: Infinity, ease: "linear" }}>
        <circle cx="110" cy="130" r="40" fill="none" stroke={BLUE} strokeOpacity="0.35" strokeDasharray="3 6" />
        <circle cx="150" cy="130" r="3" fill={BLUE} />
      </motion.g>
      <circle cx="110" cy="130" r="26" fill={`${BLUE}22`} stroke={BLUE} strokeWidth="1.6" />
      <text x="110" y="134" textAnchor="middle" fontSize="12" fontWeight="600" fill="#e4f6ec">Base</text>
      <text x="110" y="190" textAnchor="middle" fontSize="11" fill="#8fb3a2">LP flows</text>
      {/* Hyperliquid */}
      <motion.g style={{ originX: "290px", originY: "130px" }} animate={play ? { rotate: -360 } : undefined} transition={{ duration: 12, repeat: Infinity, ease: "linear" }}>
        <circle cx="290" cy="130" r="40" fill="none" stroke={CYAN} strokeOpacity="0.35" strokeDasharray="3 6" />
        <circle cx="250" cy="130" r="3" fill={CYAN} />
      </motion.g>
      <circle cx="290" cy="130" r="26" fill={`${CYAN}22`} stroke={CYAN} strokeWidth="1.6" />
      <text x="290" y="134" textAnchor="middle" fontSize="9" fontWeight="600" fill="#e4f6ec">Hyperliquid</text>
      <text x="290" y="190" textAnchor="middle" fontSize="11" fill="#8fb3a2">Perp settlement</text>
      {/* pulse */}
      <motion.circle r="5" fill={MINT} animate={play ? { cx: xs, cy: ys, opacity: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0] } : { opacity: 0 }} transition={loopT(2.4, { ease: "easeInOut", repeatDelay: 0.6 })} style={{ filter: `drop-shadow(0 0 6px ${MINT})` }} />
      <motion.circle r="4" fill={BLUE} animate={play ? { cx: [...xs].reverse(), cy: [...ys].reverse(), opacity: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0] } : { opacity: 0 }} transition={loopT(2.4, { ease: "easeInOut", repeatDelay: 0.6, delay: 1.5 })} />
    </svg>
  );
}

// 4 · Controls: a position pushes toward its limit and is held back; checks tick.
function ControlsGraphic({ play }: { play: boolean }) {
  return (
    <svg viewBox="0 0 400 220" className="size-full">
      <text x="60" y="62" fontSize="11" fill="#8fb3a2">Exposure</text>
      <text x="340" y="62" textAnchor="end" fontSize="11" fill={PINK}>Limit</text>
      <rect x="60" y="74" width="280" height="12" rx="6" fill="rgba(255,255,255,.06)" />
      <rect x="270" y="74" width="70" height="12" rx="6" fill={`${PINK}33`} />
      <line x1="270" y1="66" x2="270" y2="94" stroke={PINK} strokeWidth="1.6" />
      <motion.rect x="60" y="74" height="12" rx="6" fill={G} animate={play ? { width: [80, 205, 205, 80] } : { width: 150 }} transition={loopT(3.4, { times: [0, 0.45, 0.65, 1] })} />
      <motion.g animate={play ? { x: [0, 125, 125, 0] } : { x: 70 }} transition={loopT(3.4, { times: [0, 0.45, 0.65, 1] })}>
        <circle cx="140" cy="80" r="9" fill="#04100b" stroke={G} strokeWidth="2" />
      </motion.g>
      {/* checks */}
      {["Tx check", "Fee rules", "Role permissions"].map((t, i) => (
        <g key={t} transform={`translate(60 ${120 + i * 28})`}>
          <rect width="280" height="20" rx="6" fill="rgba(255,255,255,.03)" />
          <text x="34" y="14" fontSize="11" fill="#cfeee0">{t}</text>
          <motion.g initial={{ scale: 0.6, opacity: 0.25 }} animate={play ? { scale: [0.6, 1, 1, 0.6], opacity: [0.25, 1, 1, 0.25] } : { scale: 1, opacity: 1 }} transition={loopT(3.4, { delay: 0.4 + i * 0.25, times: [0, 0.2, 0.8, 1] })} style={{ originX: "16px", originY: "10px" }}>
            <circle cx="16" cy="10" r="7" fill={G} />
            <path d="M12.8 10.2l2.2 2.2 4-4.2" stroke="#04100b" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        </g>
      ))}
    </svg>
  );
}

const GRAPHICS: Record<string, (p: { play: boolean }) => React.ReactElement> = {
  stack: StackGraphic,
  flow: OwnershipGraphic,
  globe: NetworkGraphic,
  shield: ControlsGraphic,
};

// One feature row: copy on one side, the animated stage on the other. Rows alternate (copy left
// on odd rows, stage left on even rows); on phones the copy always comes first.
function ValueRow({ item, index }: { item: (typeof PROTOCOL.valueProps)[number]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const reduce = useReducedMotion();
  const Graphic = GRAPHICS[item.icon] ?? StackGraphic;
  const flip = index % 2 === 1;
  return (
    <article ref={ref} className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-20">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.85, ease: EASE }}
        className={`flex flex-col gap-4 ${flip ? "lg:order-2" : ""}`}
      >
        <p className="text-[14px] uppercase tracking-[0.24em] text-white/60">Feature {String(index + 1).padStart(2, "0")}</p>
        <h3 className="text-[34px] font-medium leading-[40px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal] sm:text-[44px] sm:leading-[50px]">
          {item.title}
        </h3>
        <p className="max-w-[480px] text-pretty text-[16px] font-light leading-[26px] text-white/75 sm:text-[18px] sm:leading-[28px]">{item.body}</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.95, ease: EASE, delay: 0.1 }}
        className={`group/value radius-graphic relative aspect-[5/4] overflow-hidden bg-[linear-gradient(180deg,#0c2219_0%,#07140e_100%)] ${flip ? "lg:order-1" : ""}`}
      >
        <span aria-hidden className="pointer-events-none absolute left-6 top-5 z-10 text-[14px] tabular-nums text-white/40">
          {String(index + 1).padStart(2, "0")}
        </span>
        {/* One soft, blurred glow behind the graphic (no hard radial edge), and a faint grid that
            fades out evenly toward the corners */}
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 h-[60%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#3dc486] opacity-[0.13] blur-[80px]" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_85%_85%_at_50%_50%,#000_35%,transparent_100%)] [-webkit-mask-image:radial-gradient(ellipse_85%_85%_at_50%_50%,#000_35%,transparent_100%)]"
          style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)", backgroundSize: "32px 32px", backgroundPosition: "center" }}
        />
        <div aria-hidden className="relative flex size-full items-center justify-center px-6 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/value:scale-[1.04]">
          <div className="aspect-[400/220] w-full max-w-[560px]">
            <Graphic play={inView && !reduce} />
          </div>
        </div>
      </motion.div>
    </article>
  );
}

export default function ValueCards() {
  return (
    <div className="mx-auto flex max-w-[1152px] flex-col gap-20 lg:gap-[120px]">
      {PROTOCOL.valueProps.map((item, i) => (
        <ValueRow key={item.title} item={item} index={i} />
      ))}
    </div>
  );
}
