"use client";

import React, { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Icon, type Pillar } from "../ui/PillarGrid";
import { EASE, VIEWPORT } from "../ui/SectionHeading";
import { PERSONA_GRAPHICS } from "./PersonaGraphics";

// "Built for people like you" personas as six selectable tabs, straight on the section's grey
// (no panel behind them): pill tabs (icon + short name) wrap and centre (one sideways-scrolling
// row on phones), the selected pill sits on the deep green. Below, picking a tab slides the
// persona's icon, title and copy in from the left and its animated graphic (PersonaGraphics) in
// from the right; fixed heights so the page doesn't jump. ARIA tabs: arrow keys / Home / End.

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
      <div
        role="tablist"
        aria-label="Personas"
        onKeyDown={onKey}
        className="-mx-5 flex snap-x gap-2 overflow-x-auto px-5 [scrollbar-width:none] [mask-image:linear-gradient(90deg,transparent,#000_20px,#000_calc(100%-20px),transparent)] sm:mx-auto sm:max-w-[960px] sm:flex-wrap sm:justify-center sm:gap-3 sm:overflow-visible sm:px-0 sm:[mask-image:none] [&::-webkit-scrollbar]:hidden"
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
              className={`inline-flex h-11 shrink-0 snap-center items-center gap-2 rounded-full px-4 text-[15px] font-medium leading-none transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3dc486] sm:h-12 sm:px-5 sm:text-[16px] ${
                on ? "bg-[#01563e] text-white" : "bg-white/[0.05] text-white/70 hover:bg-white/[0.09] hover:text-white"
              }`}
            >
              <Icon name={it.icon} className={`size-[18px] sm:size-5 ${on ? "text-[#7dffae]" : "text-white/60"}`} />
              {short(it.title)}
            </button>
          );
        })}
      </div>

      <div
        id={`${base}-panel`}
        role="tabpanel"
        aria-labelledby={`${base}-tab-${active}`}
        className="mx-auto mt-10 grid max-w-[1152px] grid-cols-1 items-center gap-8 sm:mt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16"
      >
        {/* left: who it's for */}
        <div className="grid min-h-[250px] sm:min-h-[220px] lg:min-h-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: -32 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: -16 }}
              transition={{ duration: 0.45, ease: EASE }}
              className="flex flex-col items-start gap-4"
            >
              <span className="grid size-16 place-items-center rounded-full bg-[#01563e]">
                <Icon name={p.icon} className="size-8 text-[#7dffae]" />
              </span>
              <h3 className="text-[24px] font-semibold leading-[30px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal] lg:text-[32px] lg:leading-[40px]">
                {p.title}
              </h3>
              <p className="max-w-[460px] text-pretty text-[16px] font-light leading-[26px] text-white/80 sm:text-[18px] sm:leading-[28px]">{p.body}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* right: the persona's animated graphic */}
        <div ref={stage} className="relative aspect-[400/280] w-full">
          <div aria-hidden className="pointer-events-none absolute inset-[-10%] bg-[radial-gradient(ellipse_55%_55%_at_50%_50%,rgba(61,196,134,0.12),transparent_70%)]" />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, x: 20 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="absolute inset-0"
            >
              {seen && <Graphic play={!reduce} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
