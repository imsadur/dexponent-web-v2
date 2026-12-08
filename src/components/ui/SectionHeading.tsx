"use client";

import React from "react";
import { motion } from "framer-motion";
import { BRAND } from "../../lib/brand";

// Shared section title pieces (homepage Capabilities / How it works, and every inner page): green eyebrow with the
// Dex mark, and an H2 whose lines each rise out of their own clipped box (DESIGN §8.7).

export const EASE = [0.22, 1, 0.36, 1] as const;
export const VIEWPORT = { once: true, margin: "-80px" } as const;

export const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: VIEWPORT,
  transition: { duration: 0.8, ease: EASE, delay },
});

const EYEBROW = "flex items-center gap-[4px] text-[16px] uppercase leading-[24px] text-[#3dc486] sm:text-[20px]";
const Mark = () => (
  <span className="relative size-[22px] shrink-0">
    <img
      src={BRAND.eyebrow}
      alt=""
      aria-hidden
      className="absolute left-[4.78px] top-[2.06px] h-[17.417px] w-[13.688px] max-w-none"
    />
  </span>
);

export const SectionEyebrow = ({ children, delay = 0, mark = true }: { children: React.ReactNode; delay?: number; mark?: boolean }) => (
  <motion.p {...fadeUp(delay)} className={EYEBROW}>
    {mark && <Mark />}
    {children}
  </motion.p>
);

// Same eyebrow without its own entrance, for blocks that animate as a whole (page heroes).
export const StaticEyebrow = ({ children, mark = true }: { children: React.ReactNode; mark?: boolean }) => (
  <p className={EYEBROW}>
    {mark && <Mark />}
    {children}
  </p>
);

// Trigger sits on the heading, never on a clipped line.
export const RevealHeading = ({ lines, id }: { lines: string[]; id?: string }) => (
  <motion.h2
    id={id}
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT}
    variants={{ visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } }}
    className="text-[36px] font-medium leading-[44px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal] sm:text-[48px] sm:leading-[58px]"
  >
    {lines.map((line) => (
      <span key={line} className="block overflow-hidden pb-[0.06em]">
        <motion.span
          className="block"
          variants={{
            hidden: { y: "110%" },
            visible: { y: "0%", transition: { duration: 0.9, ease: EASE } },
          }}
        >
          {line}
        </motion.span>
      </span>
    ))}
  </motion.h2>
);

// Two-column title block from Capabilities / How it works: eyebrow, heading and lead on the
// left; an optional aside (and CTA) on the right, right-aligned and top-aligned on lg. Stacks below lg.
export const SectionHeader = ({
  eyebrow,
  headingLines,
  lead,
  aside,
  cta,
  id,
  mark = true,
  className = "mb-10 lg:mb-[56px]",
}: {
  eyebrow?: string;
  headingLines: string[];
  lead?: string;
  aside?: string;
  cta?: React.ReactNode;
  id?: string;
  mark?: boolean; // false hides the Dex mark in the eyebrow
  className?: string;
}) => (
  <div className={`flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-[12px] ${className}`}>
    <div className="flex flex-1 flex-col items-start gap-[12px]">
      {eyebrow && <SectionEyebrow mark={mark}>{eyebrow}</SectionEyebrow>}
      <RevealHeading id={id} lines={headingLines} />
      {lead && (
        <motion.p {...fadeUp(0.3)} className="max-w-[640px] text-[16px] font-light leading-[26px] text-white sm:text-[18px]">
          {lead}
        </motion.p>
      )}
    </div>
    {(aside || cta) && (
      <div className="flex flex-1 flex-col items-start gap-[20px] lg:items-end">
        {aside && (
          <motion.p {...fadeUp(0.4)} className="max-w-[497px] text-[16px] font-light leading-[26px] text-white/80 sm:text-[18px] lg:text-right">
            {aside}
          </motion.p>
        )}
        {cta && <motion.div {...fadeUp(0.5)} className="flex">{cta}</motion.div>}
      </div>
    )}
  </div>
);
