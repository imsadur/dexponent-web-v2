"use client";

import React from "react";
import { motion } from "framer-motion";
import { GeistSans } from "geist/font/sans";
import { EASE, fadeUp, RevealHeading, SectionEyebrow } from "../ui/SectionHeading";

// Centred header (optional eyebrow, heading, optional lead) over a dark pattern image, then a
// row of tall frosted cards: blurred glass over the pattern, no borders, a soft light in the top
// corner that drifts on hover. Each card has a large mark top-left (a number or an icon) and the
// uppercase title plus copy at the bottom. Used by the Protocol "Computational DeFi Trust"
// pillars (4 across) and the LP page's "Their strategy. Your opportunity." (3 across).

export type FrostedCard = { mark: React.ReactNode; title: string; body: string };

const COLS = {
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
} as const;

export default function FrostedCardSection({
  id,
  eyebrow,
  heading,
  lead,
  cards,
  pattern,
  columns = 4,
}: {
  id: string; // heading id
  eyebrow?: string;
  heading: string;
  lead?: string;
  cards: readonly FrostedCard[];
  pattern: string; // background image path
  columns?: keyof typeof COLS;
}) {
  return (
    <section aria-labelledby={id} className={`${GeistSans.className} relative overflow-hidden bg-[#020806] section-y`}>
      {/* Dark pattern backdrop, melted into the neighbouring sections */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pattern} alt="" className="size-full object-cover opacity-60 [filter:brightness(0.75)_saturate(0.8)]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#0d0f0f_0%,rgba(13,15,15,0)_22%,rgba(13,15,15,0)_78%,#0d0f0f_100%)]" />
      </div>

      <div className="page-container relative">
        <div className="mx-auto mb-10 flex max-w-[760px] flex-col items-center gap-[12px] text-center lg:mb-16">
          {eyebrow && <SectionEyebrow mark={false}>{eyebrow}</SectionEyebrow>}
          <RevealHeading id={id} lines={[heading]} />
          {lead && (
            <motion.p {...fadeUp(0.3)} className="text-balance text-[16px] font-light leading-[26px] text-white/75 sm:text-[18px] sm:leading-[28px]">
              {lead}
            </motion.p>
          )}
        </div>

        <ul className={`mx-auto grid grid-cols-1 gap-4 lg:gap-5 ${COLS[columns]} ${columns === 3 ? "max-w-[1152px]" : ""}`}>
          {cards.map((card, i) => (
            <motion.li
              key={card.title}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.85, ease: EASE, delay: 0.08 * i }}
              className="group/frost relative isolate flex min-h-[320px] flex-col justify-between gap-10 overflow-hidden rounded-[16px] bg-[#01563e]/80 px-6 py-[29px] backdrop-blur-xl transition-colors [@media(pointer:coarse)]:bg-[#01563e]/[0.95] [@media(pointer:coarse)]:backdrop-blur-none duration-500 hover:bg-[#01563e]/90 sm:min-h-[400px] lg:px-8 lg:py-[38px]"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -right-16 -top-16 -z-10 size-56 rounded-full bg-white/[0.07] blur-3xl transition-transform duration-700 group-hover/frost:translate-x-[-12px] group-hover/frost:translate-y-[12px]"
              />
              <div className="text-[64px] font-light leading-none tabular-nums text-white lg:text-[72px]">{card.mark}</div>
              <div className="flex flex-col gap-3">
                <h3 className="text-[20px] font-medium uppercase leading-[26px] tracking-[0.02em] text-white lg:text-[22px] lg:leading-[30px]">{card.title}</h3>
                <p className="text-[15px] font-light leading-[24px] text-white/80">{card.body}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
