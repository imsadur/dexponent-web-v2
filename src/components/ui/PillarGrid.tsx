"use client";

import React from "react";
import { motion } from "framer-motion";
import { EASE, VIEWPORT } from "./SectionHeading";

// Three-up benefit tiles (icon, title, one line): homepage "Trade / Grow / Earn" and the LP
// page's "Less time trading / More opportunities / New ways to earn". Surface contrast only,
// no borders. Icons are drawn on Phosphor's 256 grid (regular weight).

export type PillarIcon = "trade" | "grow" | "earn" | "time" | "compass" | "chart" | "network" | "code" | "pie" | "bulb";
export type Pillar = { icon: PillarIcon; title: string; body: string };

const ICONS: Record<PillarIcon, React.ReactNode> = {
  // Candlesticks
  trade: (
    <>
      <line x1="32" y1="216" x2="224" y2="216" />
      <line x1="80" y1="40" x2="80" y2="184" />
      <rect x="56" y="72" width="48" height="80" rx="8" />
      <line x1="168" y1="56" x2="168" y2="184" />
      <rect x="144" y="88" width="48" height="64" rx="8" />
    </>
  ),
  // Users
  grow: (
    <>
      <circle cx="84" cy="108" r="52" />
      <path d="M10.2,200c25.3-30.6,57.6-48,73.8-48s48.5,17.4,73.8,48" />
      <path d="M172,56a52,52,0,1,1,0,104" />
      <path d="M181.4,152c16.2,0,48.5,17.4,73.8,48" />
    </>
  ),
  // Wallet
  earn: (
    <>
      <path d="M40,64V192a16,16,0,0,0,16,16H216a8,8,0,0,0,8-8V88a8,8,0,0,0-8-8H56A16,16,0,0,1,40,64h0A16,16,0,0,1,56,48H192" />
      <circle cx="180" cy="144" r="12" fill="currentColor" stroke="none" />
    </>
  ),
  // Clock
  time: (
    <>
      <circle cx="128" cy="128" r="96" />
      <polyline points="128 72 128 128 168 152" />
    </>
  ),
  // Compass
  compass: (
    <>
      <circle cx="128" cy="128" r="96" />
      <polygon points="176 80 112 112 80 176 144 144 176 80" />
    </>
  ),
  // Chart line up
  chart: (
    <>
      <polyline points="224 208 32 208 32 48" />
      <polyline points="224 96 160 152 96 104 32 160" />
    </>
  ),
  // Tree structure
  network: (
    <>
      <circle cx="128" cy="60" r="24" />
      <circle cx="64" cy="196" r="24" />
      <circle cx="192" cy="196" r="24" />
      <path d="M128,84v40M128,124,76,174M128,124l52,50" />
    </>
  ),
  // Code
  code: (
    <>
      <polyline points="64 88 16 128 64 168" />
      <polyline points="192 88 240 128 192 168" />
      <line x1="160" y1="40" x2="96" y2="216" />
    </>
  ),
  // Chart pie
  pie: (
    <>
      <circle cx="128" cy="128" r="96" />
      <line x1="128" y1="128" x2="128" y2="32" />
      <line x1="128" y1="128" x2="211.1" y2="176" />
    </>
  ),
  // Lightbulb
  bulb: (
    <>
      <line x1="88" y1="232" x2="168" y2="232" />
      <path d="M78.7,167A79.87,79.87,0,0,1,48,104.45C47.76,61.09,82.72,25,126.07,24a80,80,0,0,1,51.34,142.9A24.3,24.3,0,0,0,168,186v6a8,8,0,0,1-8,8H96a8,8,0,0,1-8-8v-6A24.11,24.11,0,0,0,78.7,167Z" />
    </>
  ),
};

export const Icon = ({ name }: { name: PillarIcon }) => (
  <svg
    viewBox="0 0 256 256"
    aria-hidden
    className="size-[32px] text-[#3dc486]"
    fill="none"
    stroke="currentColor"
    strokeWidth={16}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {ICONS[name]}
  </svg>
);

// columns: 3 = three across from sm (benefit rows); 3-wide = two across on tablets, three on
// desktop (longer cards, e.g. the six personas).
export default function PillarGrid({
  pillars,
  className = "",
  layout = "row",
}: {
  pillars: readonly Pillar[];
  className?: string;
  layout?: "row" | "grid";
}) {
  const cols = layout === "row" ? "sm:grid-cols-3" : "md:grid-cols-2 lg:grid-cols-3";
  return (
    <ul className={`grid grid-cols-1 gap-4 lg:gap-6 ${cols} ${className}`}>
      {pillars.map((p, i) => (
        <motion.li
          key={p.title}
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT}
          transition={{ duration: 0.8, ease: EASE, delay: 0.1 + (i % 3) * 0.1 }}
          className="flex flex-col gap-5 rounded-[16px] bg-[#151918] p-6 transition-colors duration-500 hover:bg-[#1a201e] lg:gap-6 lg:p-8"
        >
          <Icon name={p.icon} />
          <div className="flex flex-col gap-2">
            <h3 className="text-[22px] font-medium leading-[30px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal] sm:text-[24px]">
              {p.title}
            </h3>
            <p className="text-[16px] font-light leading-[26px] text-white/75 sm:text-[17px] sm:leading-[28px]">{p.body}</p>
          </div>
        </motion.li>
      ))}
    </ul>
  );
}
