"use client";

import React, { useRef, useState } from "react";
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { GeistSans } from "geist/font/sans";
import { EASE, RevealHeading, SectionEyebrow } from "../ui/SectionHeading";
import type { StepGraphic } from "./graphicKit";

// Sticky-title / scrolling-cards section (after the peachweb "Services" pattern): a dark green
// pattern stays pinned to the viewport while the section scrolls, the title block (eyebrow,
// heading, intro, step counter) is sticky on the left, and the step cards scroll up past it on
// the right: frosted glass (30px backdrop blur), title and copy, then an animated graphic.
// Stacks below lg. Reduced motion: graphics rest. Touch devices skip the live backdrop blur
// (a near-opaque tint instead) so scrolling stays smooth on mid and low-end phones. Used by the Protocol "How DTFs work" and the
// homepage "Why trade only for yourself?".

export type ScrollStep = { title: string; body: string; Graphic: StepGraphic };

function StepCard({ step }: { step: ScrollStep }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-80px" });
  const reduce = useReducedMotion();
  const { Graphic } = step;
  return (
    <div ref={ref} className="flex flex-col gap-6 rounded-[20px] bg-[#0f2a1e]/55 px-6 py-[29px] backdrop-blur-[30px] sm:px-8 sm:py-[38px] [@media(pointer:coarse)]:bg-[#0d241a]/[0.92] [@media(pointer:coarse)]:backdrop-blur-none">
      <div className="flex flex-col gap-2">
        <h3 className="text-[24px] font-semibold leading-[30px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal] lg:text-[28px] lg:leading-[34px]">
          {step.title}
        </h3>
        <p className="text-[16px] font-light leading-[26px] text-white/75">{step.body}</p>
      </div>
      <div className="radius-graphic relative h-[204px] overflow-hidden bg-[#041a11]/70 sm:h-[240px]" aria-hidden>
        <div className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 70% at 50% 50%, rgba(61,196,134,0.16), transparent 72%)" }} />
        <div className="relative mx-auto h-full max-w-[520px] px-2">
          <Graphic play={inView && !reduce} />
        </div>
      </div>
    </div>
  );
}

export default function ScrollStepsSection({
  id,
  eyebrow,
  headingLines,
  intro,
  steps,
  pattern,
  patternScale = 1.05,
  className = "",
}: {
  id: string; // heading id
  eyebrow?: string;
  headingLines: string[];
  intro?: React.ReactNode; // copy (and CTA) under the heading
  steps: readonly ScrollStep[];
  pattern: string; // background image path
  patternScale?: number; // zoom on the pattern, e.g. 1.365 = hexagons 30% larger than the default
  className?: string;
}) {
  const n = steps.length;
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 40%", "end 85%"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => setActive(Math.min(n - 1, Math.max(0, Math.floor(p * n)))));

  return (
    <section aria-labelledby={id} className={`${GeistSans.className} relative bg-[#04140d] section-y ${className}`}>
      {/* Pattern pinned to the viewport while the section scrolls past (the cards glide over it),
          kept very faint and soft, faded into the neighbouring sections at both ends */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pattern} alt="" className="size-full object-cover opacity-[0.22] mix-blend-screen blur-[2px]" style={{ transform: `scale(${patternScale})` }} />
        </div>
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[220px] bg-[linear-gradient(180deg,#0d0f0f,rgba(13,15,15,0))]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[220px] bg-[linear-gradient(0deg,#0d0f0f,rgba(13,15,15,0))]" />

      <div className="page-container relative mx-auto grid max-w-[1440px] grid-cols-1 gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-[140px] lg:self-start">
          <div className="flex flex-col gap-1">
            {eyebrow && <SectionEyebrow mark={false}>{eyebrow}</SectionEyebrow>}
            <RevealHeading id={id} lines={headingLines} />
          </div>
          {intro && <div className="mt-6 flex max-w-[460px] flex-col items-start gap-6">{intro}</div>}
          <p className="mt-8 hidden text-[14px] tabular-nums text-white/50 lg:block">
            <span className="text-white">{String(active + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")}
          </p>
        </div>

        <ol ref={listRef} className="flex flex-col gap-5 lg:gap-6">
          {steps.map((step) => (
            <motion.li
              key={step.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.9, ease: EASE }}
            >
              <StepCard step={step} />
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
