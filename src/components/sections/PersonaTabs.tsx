"use client";

import React, { useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Icon, type Pillar } from "../ui/PillarGrid";
import { EASE, VIEWPORT } from "../ui/SectionHeading";

// "Built for people like you" personas as six selectable tabs with one changing description
// underneath: the same information as six cards in far less space. One panel on the section's
// dark surface (no borders): pill tabs (icon + short name) wrap and centre (one sideways-scrolling
// row on phones), the selected pill
// sits on the deep green; below, the persona's icon, title and copy cross-fade in a fixed-height
// area so the page doesn't jump. ARIA tabs: arrow keys / Home / End move between tabs.

const short = (title: string) => title.replace(/^The\s+/, "");

export default function PersonaTabs({ items }: { items: readonly Pillar[] }) {
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const base = useId();
  const n = items.length;
  const p = items[active];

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
      className="rounded-[20px] bg-[#151918] px-5 py-[29px] sm:px-8 sm:py-[38px] lg:px-12 lg:py-12"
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
        className="relative mx-auto mt-10 grid min-h-[236px] max-w-[640px] place-items-start text-center sm:mt-12 sm:min-h-[208px]"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={active}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="flex w-full flex-col items-center gap-4"
          >
            <span className="grid size-16 place-items-center rounded-full bg-[#01563e]">
              <Icon name={p.icon} className="size-8 text-[#7dffae]" />
            </span>
            <h3 className="text-[24px] font-semibold leading-[30px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal] lg:text-[28px] lg:leading-[34px]">
              {p.title}
            </h3>
            <p className="text-pretty text-[16px] font-light leading-[26px] text-white/80 sm:text-[18px] sm:leading-[28px]">{p.body}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
