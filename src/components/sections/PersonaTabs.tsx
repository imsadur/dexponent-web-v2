"use client";

import React, { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Icon, type Pillar } from "../ui/PillarGrid";
import { EASE, VIEWPORT } from "../ui/SectionHeading";
import { PERSONA_GRAPHICS } from "./PersonaGraphics";

// "Built for people like you" personas as six selectable oval chips, straight on the section's grey:
// one row of chips (the persona's icon on a round tile, the name beside it; sideways-scrolling on
// phones and tablets), the selected chip ringed in the CTA green. Below, the animated graphic
// (80% width on phones; on desktop its column is sized to the same width) slides in on the left and the title and copy on the right, both
// bottom-aligned; fixed heights so the page doesn't jump. ARIA tabs: arrow keys / Home / End move between them.

const short = (title: string) => title.replace(/^The\s+/, "");

export default function PersonaTabs({ items }: { items: readonly Pillar[] }) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { once: true, amount: 0.4 });
  const base = useId();
  const n = items.length;
  const p = items[active];
  const Graphic = PERSONA_GRAPHICS[active % PERSONA_GRAPHICS.length];

  // Pick a tab and keep it in view in the phone's sideways-scrolling row.
  const select = (i: number) => {
    setActive(i);
    const el = tabs.current[i];
    const row = el?.parentElement;
    if (el && row && row.scrollWidth > row.clientWidth) row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2, behavior: reduce ? "auto" : "smooth" });
  };

  const onKey = (e: React.KeyboardEvent) => {
    const next = { ArrowRight: active + 1, ArrowDown: active + 1, ArrowLeft: active - 1, ArrowUp: active - 1, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const i = (next + n) % n;
    select(i);
    tabs.current[i]?.focus();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
    >
      {/* six persona chips in one row (sideways-scrolling on phones and tablets): the persona's icon
          on a round tile with the name beside it; the selected chip turns deep green with the CTA-green ring */}
      <div
        role="tablist"
        aria-label="Personas"
        onKeyDown={onKey}
        className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 py-1 [scrollbar-width:none] [mask-image:linear-gradient(90deg,transparent,#000_20px,#000_calc(100%-20px),transparent)] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:[mask-image:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((it, i) => {
          const on = i === active;
          return (
            <button
              key={it.title}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`${base}-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={on}
              aria-controls={`${base}-panel`}
              tabIndex={on ? 0 : -1}
              onClick={() => select(i)}
              className={`group/tab flex shrink-0 snap-center items-center gap-2.5 whitespace-nowrap rounded-full py-2 pl-2 pr-5 text-left transition-[background-color,box-shadow] duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3dc486] ${
                on ? "bg-[#01563e] shadow-[inset_0_0_0_2px_#3dc486]" : "bg-white/[0.035] hover:bg-white/[0.06]"
              }`}
            >
              <span aria-hidden className={`grid size-9 place-items-center rounded-full transition-colors duration-300 ${on ? "bg-black/20" : "bg-white/[0.06] group-hover/tab:bg-white/[0.09]"}`}>
                <Icon name={it.icon} className={`size-[18px] transition-colors duration-300 ${on ? "text-[#7dffae]" : "text-white/60 group-hover/tab:text-white/80"}`} />
              </span>
              <span className={`text-[14px] font-medium leading-[18px] transition-colors duration-300 sm:text-[15px] ${on ? "text-white" : "text-white/65 group-hover/tab:text-white"}`}>
                {short(it.title)}
              </span>
            </button>
          );
        })}
      </div>

      <div
        id={`${base}-panel`}
        role="tabpanel"
        aria-labelledby={`${base}-tab-${active}`}
        className="mt-10 grid grid-cols-1 items-end gap-4 sm:mt-14 lg:grid-cols-[minmax(0,15fr)_minmax(0,16fr)] lg:gap-[110px]"
      >
        {/* left: the persona's animated graphic */}
        <div ref={stage} className="relative mx-auto aspect-[3/2] w-[80%] lg:mx-0 lg:w-full">
          <div aria-hidden className="pointer-events-none absolute inset-[-10%] bg-[radial-gradient(ellipse_55%_55%_at_50%_50%,rgba(61,196,134,0.12),transparent_70%)]" />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: -20 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="radius-graphic absolute inset-0 overflow-hidden"
            >
              {seen && <Graphic play={!reduce} />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* right: who it's for, bottom-aligned with the graphic */}
        <div className="grid min-h-[190px] items-start sm:min-h-[150px] lg:min-h-0 lg:items-end">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: 32 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: 16 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="flex flex-col items-start gap-4"
            >
              <h3 className="text-[24px] font-semibold leading-[30px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal] lg:text-[32px] lg:leading-[40px]">
                {p.title}
              </h3>
              <p className="max-w-[460px] text-pretty text-[16px] font-light leading-[26px] text-white/80 sm:text-[18px] sm:leading-[28px]">{p.body}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
