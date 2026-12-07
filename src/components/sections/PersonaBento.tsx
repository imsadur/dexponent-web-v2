"use client";

import React, { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Icon, type Pillar } from "../ui/PillarGrid";
import { EASE, VIEWPORT } from "../ui/SectionHeading";
import { Chip, G, MINT, TEXT, loopT } from "./graphicKit";

// "Built for people like you" persona bento (desktop): left column = one featured card on the
// same dark surface as the rest, bigger, with a small animated graphic, plus a wide compact card under it; right
// = four equal cards in a 2 × 2 grid. Both columns stretch to the same height. Tablet: featured
// full width, the rest two across. Phones: one column. Surface contrast only, no borders.

const reveal = (i: number) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: VIEWPORT,
  transition: { duration: 0.8, ease: EASE, delay: 0.1 + i * 0.08 },
});

const Title = ({ children, big = false }: { children: React.ReactNode; big?: boolean }) => (
  <h3
    className={`font-medium tracking-normal text-white [font-family:inherit] [font-variation-settings:normal] ${
      big ? "text-[24px] leading-[30px] lg:text-[28px] lg:leading-[34px]" : "text-[21px] leading-[28px] lg:text-[22px] lg:leading-[30px]"
    }`}
  >
    {children}
  </h3>
);

// Featured graphic: your strategy's line draws in, then others join it one by one.
// Illustrative only: no prices, returns or counts.
const LINE = "M24 132 L74 118 L112 124 L156 96 L196 104 L238 72 L276 80 L316 46";
const JOINERS = [0, 1, 2, 3, 4];
function JoinGraphic({ play, seen }: { play: boolean; seen: boolean }) {
  return (
    <svg viewBox="0 0 400 170" className="size-full" aria-hidden>
      {[46, 88, 130].map((y) => (
        <line key={y} x1="24" y1={y} x2="376" y2={y} stroke="rgba(255,255,255,.07)" />
      ))}
      <defs>
        <linearGradient id="pb-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={MINT} stopOpacity="0.28" />
          <stop offset="1" stopColor={MINT} stopOpacity="0" />
        </linearGradient>
        <clipPath id="pb-wipe">
          <motion.rect x="0" y="0" height="170" initial={{ width: 0 }} animate={{ width: seen ? 400 : 0 }} transition={{ duration: 1.6, ease: EASE, delay: 0.2 }} />
        </clipPath>
      </defs>
      <g clipPath="url(#pb-wipe)">
        <path d={`${LINE} L316 150 L24 150 Z`} fill="url(#pb-fill)" />
        <path d={LINE} fill="none" stroke={MINT} strokeWidth="2.2" strokeLinejoin="round" />
      </g>
      <motion.circle cx="316" cy="46" r="5" fill={MINT} animate={play ? { r: [5, 7, 5] } : undefined} transition={loopT(2)} />
      <Chip x={92} y={30} text="Your strategy" color={MINT} w={100} />
      {/* others joining: avatars slide into a stack */}
      {JOINERS.map((i) => {
        const cx = 262 + i * 20;
        return (
          <motion.g
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={play ? { opacity: [0, 1, 1, 0], y: [10, 0, 0, 0] } : { opacity: 1, y: 0 }}
            transition={play ? loopT(5, { delay: 1.4 + i * 0.35, times: [0, 0.12, 0.85, 1], ease: "easeOut" }) : { duration: 0 }}
          >
            <circle cx={cx} cy="148" r="11" fill="#0c3a2a" stroke={G} strokeWidth="1.4" />
            <circle cx={cx} cy="145" r="3" fill={MINT} />
            <path d={`M${cx - 5} 154 a5 4 0 0 1 10 0`} fill={MINT} />
          </motion.g>
        );
      })}
      <text x="238" y="152" textAnchor="end" fontSize="11" fontWeight="600" fill={TEXT} opacity="0.75">
        Others join in
      </text>
    </svg>
  );
}

function Featured({ p }: { p: Pillar }) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const seen = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();
  return (
    <motion.li ref={ref} {...reveal(0)} className="relative flex flex-1 flex-col gap-6 overflow-hidden rounded-[20px] bg-[#151918] px-6 py-[29px] sm:px-8 sm:py-[38px]">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-[320px] rounded-full bg-[#3dc486] opacity-[0.08] blur-[90px]" />
      <span className="relative flex size-12 items-center justify-center rounded-[12px] bg-[#3dc486]/10">
        <Icon name={p.icon} className="size-6 text-[#3dc486]" />
      </span>
      <div className="relative flex max-w-[460px] flex-col gap-3">
        <Title big>{p.title}</Title>
        <p className="text-[16px] font-light leading-[26px] text-white/75 sm:text-[18px] sm:leading-[28px]">{p.body}</p>
      </div>
      <div className="relative mt-auto h-[170px] overflow-hidden rounded-[14px] bg-[#0b2a1d]/60 sm:h-[200px]">
        <div className="mx-auto h-full max-w-[460px] px-2">
          <JoinGraphic play={inView && !reduce} seen={seen || !!reduce} />
        </div>
      </div>
    </motion.li>
  );
}

function Card({ p, i, wide = false }: { p: Pillar; i: number; wide?: boolean }) {
  return (
    <motion.li
      {...reveal(i)}
      className={`group/persona flex rounded-[20px] bg-[#151918] px-6 py-[29px] transition-colors duration-500 hover:bg-[#1a201e] lg:px-8 lg:py-[38px] ${
        wide ? "flex-col gap-5 sm:flex-row sm:items-start sm:gap-6" : "flex-col gap-5 lg:gap-6"
      }`}
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-[12px] bg-[#3dc486]/10 transition-colors duration-500 group-hover/persona:bg-[#3dc486]/20">
        <Icon name={p.icon} className="size-6 text-[#3dc486]" />
      </span>
      <div className={`flex flex-col gap-2 ${wide ? "" : "mt-auto"}`}>
        <Title>{p.title}</Title>
        <p className="text-[15px] font-light leading-[24px] text-white/70 sm:text-[16px] sm:leading-[26px]">{p.body}</p>
      </div>
    </motion.li>
  );
}

export default function PersonaBento({ items }: { items: readonly Pillar[] }) {
  const [featured, ...rest] = items;
  const compact = rest[rest.length - 1];
  const grid = rest.slice(0, -1);
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6">
      <ul className="flex flex-col gap-4 lg:gap-6">
        <Featured p={featured} />
        {compact && <Card p={compact} i={1} wide />}
      </ul>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:auto-rows-fr lg:gap-6">
        {grid.map((p, i) => (
          <Card key={p.title} p={p} i={i + 2} />
        ))}
      </ul>
    </div>
  );
}
