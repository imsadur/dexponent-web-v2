"use client";

import { motion } from "framer-motion";
import { EASE, VIEWPORT } from "../ui/SectionHeading";
import { Chip, G, MINT, MUTED, PINK, PURPLE, TEXT, loopT } from "./graphicKit";

// Graphics for the homepage "Why trade only for yourself?" cards (400 × 160 SVGs). No prices or
// returns: they show the idea, not performance. Reduced motion (play = false): resting frame.

// Trade: your strategy's candles print one by one; buy and sell marks pulse where you acted.
const CANDLES = [
  { o: 104, c: 92, h: 86, l: 110 },
  { o: 92, c: 98, h: 88, l: 104 },
  { o: 98, c: 80, h: 74, l: 102 },
  { o: 80, c: 86, h: 76, l: 92 },
  { o: 86, c: 66, h: 60, l: 90 },
  { o: 66, c: 72, h: 62, l: 78 },
  { o: 72, c: 52, h: 46, l: 76 },
  { o: 52, c: 44, h: 38, l: 58 },
];
export function TradeGraphic({ play }: { play: boolean }) {
  return (
    <svg viewBox="0 0 400 160" className="size-full">
      {[50, 90, 130].map((y) => (
        <line key={y} x1="40" y1={y} x2="360" y2={y} stroke="rgba(255,255,255,.06)" />
      ))}
      {CANDLES.map((k, i) => {
        const x = 70 + i * 36;
        const up = k.c < k.o;
        const col = up ? G : PINK;
        const top = Math.min(k.o, k.c);
        const last = i === CANDLES.length - 1;
        return (
          <motion.g
            key={i}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.5, ease: EASE, delay: 0.12 * i }}
          >
            <line x1={x} y1={k.h} x2={x} y2={k.l} stroke={col} strokeWidth="1.4" strokeOpacity="0.8" />
            <motion.rect
              x={x - 7}
              y={top}
              width="14"
              height={Math.max(4, Math.abs(k.o - k.c))}
              rx="2"
              fill={col}
              fillOpacity={up ? 0.85 : 0.7}
              style={{ originY: 1 }}
              animate={last && play ? { scaleY: [1, 1.35, 0.85, 1] } : undefined}
              transition={loopT(2.6)}
            />
          </motion.g>
        );
      })}
      {/* where you acted */}
      <motion.g animate={play ? { opacity: [0.5, 1, 0.5] } : undefined} transition={loopT(2.2)}>
        <circle cx="106" cy="112" r="4" fill={G} />
        <Chip x={106} y={134} text="Buy" color={G} w={44} />
      </motion.g>
      <motion.g animate={play ? { opacity: [0.5, 1, 0.5] } : undefined} transition={loopT(2.2, { delay: 1.1 })}>
        <circle cx="322" cy="36" r="4" fill={PINK} />
        <Chip x={276} y={30} text="Sell" color={PINK} w={44} />
      </motion.g>
      <Chip x={92} y={26} text="Your strategy" color={MINT} w={96} />
    </svg>
  );
}

// Grow: your DTF at the centre; subscribers appear around it and their capital flows in.
const SUBS = [
  { x: 70, y: 44 },
  { x: 60, y: 116 },
  { x: 132, y: 136 },
  { x: 268, y: 136 },
  { x: 340, y: 116 },
  { x: 330, y: 44 },
];
export function GrowGraphic({ play }: { play: boolean }) {
  return (
    <svg viewBox="0 0 400 160" className="size-full">
      {SUBS.map((s, i) => {
        const d = `M${s.x} ${s.y} L200 80`;
        return (
          <g key={i}>
            <motion.path d={d} stroke={G} strokeOpacity="0.4" strokeDasharray="3 5" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={VIEWPORT} transition={{ duration: 0.8, ease: EASE, delay: 0.3 + 0.12 * i }} />
            <motion.circle
              r="3"
              fill={MINT}
              style={{ offsetPath: `path("${d}")` }}
              initial={{ opacity: 0 }}
              animate={play ? { offsetDistance: ["0%", "100%"], opacity: [0, 1, 0] } : { opacity: 0 }}
              transition={loopT(1.8, { delay: 0.3 * i, repeatDelay: 0.6 })}
            />
            <motion.g initial={{ scale: 0, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={VIEWPORT} transition={{ duration: 0.5, ease: EASE, delay: 0.2 + 0.12 * i }} style={{ originX: 0.5, originY: 0.5 }}>
              <circle cx={s.x} cy={s.y} r="13" fill={`${MINT}18`} stroke={MINT} strokeOpacity="0.8" strokeWidth="1.3" />
              <circle cx={s.x} cy={s.y - 3} r="3.5" fill={MINT} fillOpacity="0.85" />
              <path d={`M${s.x - 6} ${s.y + 7} a6 5 0 0 1 12 0`} fill={MINT} fillOpacity="0.85" />
            </motion.g>
          </g>
        );
      })}
      <motion.circle cx="200" cy="80" fill="none" stroke={G} strokeOpacity="0.3" initial={{ r: 40, opacity: 0.6 }} animate={play ? { r: [36, 48, 36], opacity: [0.6, 0, 0.6] } : { r: 40, opacity: 0.6 }} transition={play ? loopT(2.4) : { duration: 0.3 }} />
      <circle cx="200" cy="80" r="30" fill="#0c261b" stroke={G} strokeWidth="1.6" />
      <text x="200" y="77" textAnchor="middle" fontSize="11" fontWeight="600" fill={TEXT}>Your</text>
      <text x="200" y="91" textAnchor="middle" fontSize="11" fontWeight="600" fill={TEXT}>DTF</text>
    </svg>
  );
}

// Earn: fees flow from the DTF back to you; the two fee types light up in turn.
export function EarnGraphic({ play }: { play: boolean }) {
  return (
    <svg viewBox="0 0 400 160" className="size-full">
      <path d="M136 72 C 190 30, 222 30, 276 72" fill="none" stroke="rgba(255,255,255,.25)" strokeDasharray="4 5" />
      {/* DTF vault */}
      <motion.circle cx="96" cy="80" fill="none" stroke={G} strokeOpacity="0.3" initial={{ r: 42, opacity: 0.6 }} animate={play ? { r: [38, 50, 38], opacity: [0.6, 0, 0.6] } : { r: 42, opacity: 0.6 }} transition={play ? loopT(2.4) : { duration: 0.3 }} />
      <circle cx="96" cy="80" r="32" fill="#0c261b" stroke={G} strokeWidth="1.6" />
      <text x="96" y="84" textAnchor="middle" fontSize="12" fontWeight="600" fill={TEXT}>Your DTF</text>
      {/* you: wallet filling */}
      <rect x="276" y="52" width="76" height="56" rx="12" fill={`${PURPLE}14`} stroke={PURPLE} strokeOpacity="0.8" strokeWidth="1.4" />
      <rect x="290" y="92" width="48" height="6" rx="3" fill="rgba(255,255,255,.08)" />
      <motion.rect x="290" y="92" height="6" rx="3" fill={PURPLE} initial={{ width: 30 }} animate={play ? { width: [8, 48] } : { width: 30 }} transition={play ? { duration: 6, repeat: Infinity, ease: "linear" } : { duration: 0 }} />
      <text x="314" y="80" textAnchor="middle" fontSize="12" fontWeight="600" fill={TEXT}>You</text>
      {/* fee coins */}
      {[0, 1, 2].map((i) => (
        <motion.g
          key={i}
          style={{ offsetPath: 'path("M136 72 C 190 30, 222 30, 276 72")', offsetRotate: "0deg" }}
          initial={{ opacity: 0 }}
          animate={play ? { offsetDistance: ["0%", "100%"], opacity: [0, 1, 1, 0] } : { opacity: 0 }}
          transition={loopT(2, { ease: "easeInOut", delay: i * 0.7, repeatDelay: 0.1 })}
        >
          <circle r="7" fill={MINT} />
          <text y="3.5" textAnchor="middle" fontSize="9" fontWeight="700" fill="#04100b">$</text>
        </motion.g>
      ))}
      <motion.g animate={play ? { opacity: [0.45, 1, 0.45] } : undefined} transition={loopT(2.4)}>
        <Chip x={170} y={132} text="Management fee" color={G} w={112} />
      </motion.g>
      <motion.g animate={play ? { opacity: [0.45, 1, 0.45] } : undefined} transition={loopT(2.4, { delay: 1.2 })}>
        <Chip x={292} y={132} text="Performance fee" color={PURPLE} w={116} />
      </motion.g>
      <text x="360" y="22" textAnchor="end" fontSize="10" fill={MUTED}>Illustrative</text>
    </svg>
  );
}
