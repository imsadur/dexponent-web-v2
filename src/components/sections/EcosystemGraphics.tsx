"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { EASE, VIEWPORT } from "../ui/SectionHeading";

// Card graphics for the homepage Ecosystem cards, each a small product moment that says what
// the card says:
// - Managers ("Turn your trading strategy into a fund and let others subscribe"): your strategy
//   as a DTF card, its line drawing in, subscribers joining one by one, fees flowing back to you.
// - LPs ("Subscribe to strategies by other traders and participate in their performance"): two
//   strategies from different managers, one gets picked and joined, and your
//   position line follows that strategy's line.
// No figures: they illustrate the flow, not performance. Reduced motion: no loops.

type Tone = "light" | "dark" | "mint";

const PALETTE = {
  // on the bright green card
  light: { ink: "#0d0f0f", sub: "rgba(13,15,15,0.62)", surface: "rgba(13,15,15,0.07)", raised: "#0d0f0f", onRaised: "#04ff64", line: "#01563e", soft: "rgba(13,15,15,0.14)", card: "#04ff64" },
  // on the deep green card
  // on the logo-light-green card
  mint: { ink: "#0d0f0f", sub: "rgba(13,15,15,0.62)", surface: "rgba(13,15,15,0.07)", raised: "#0d0f0f", onRaised: "#42fba6", line: "#01563e", soft: "rgba(13,15,15,0.14)", card: "#42fba6" },
  dark: { ink: "#ffffff", sub: "rgba(255,255,255,0.62)", surface: "rgba(255,255,255,0.07)", raised: "#04ff64", onRaised: "#0d0f0f", line: "#7dffae", soft: "rgba(255,255,255,0.16)", card: "#01563e" },
} as const;

// Steps every `ms` while the graphic is on screen (paused off screen and for reduced motion).
function useTicker(count: number, ms: number) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-60px" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!inView || reduce) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % count), ms);
    return () => window.clearInterval(id);
  }, [inView, reduce, count, ms]);
  return { ref, step, reduce: !!reduce };
}

// Same command count in every line so they can morph into each other.
const LINES = {
  up: "M0 34 L14 30 L26 32 L40 22 L54 25 L68 15 L82 18 L96 8 L110 10 L124 3",
  steady: "M0 26 L14 24 L28 27 L42 20 L56 22 L70 17 L84 19 L98 13 L112 15 L124 11",
} as const;

// Line revealed left to right with a clip wipe (pathLength miscounts with non-scaling strokes).
function Spark({ d, color, w, h, delay = 0, strokeWidth = 2 }: { d: string; color: string; w: number | string; h: number; delay?: number; strokeWidth?: number }) {
  return (
    <motion.div
      style={{ width: w, height: h }}
      initial={{ clipPath: "inset(-20% 100% -20% 0)" }}
      whileInView={{ clipPath: "inset(-20% 0% -20% 0)" }}
      viewport={VIEWPORT}
      transition={{ duration: 1.2, ease: EASE, delay }}
    >
      <svg viewBox="0 0 124 38" width="100%" height={h} preserveAspectRatio="none" fill="none" aria-hidden className="overflow-visible">
        <path d={d} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </motion.div>
  );
}

const SUBSCRIBERS = ["A", "K", "M", "R", "S"];

// Managers: your strategy becomes a fund; subscribers join; fees flow back to you.
export function ManagerFundGraphic({ tone = "light" }: { tone?: Tone }) {
  const c = PALETTE[tone];
  const { ref, step, reduce } = useTicker(SUBSCRIBERS.length + 2, 1100);
  const joined = reduce ? SUBSCRIBERS.length : Math.min(step + 1, SUBSCRIBERS.length);

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[320px] pt-5">
      {/* Fees back to you */}
      <motion.div
        className="absolute -top-1 right-3 z-10 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold"
        style={{ backgroundColor: c.raised, color: c.onRaised }}
        animate={reduce ? undefined : { y: [0, -5, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden>
          <path d="M8 13V3M4 7l4-4 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Fees to you
      </motion.div>

      <div className="rounded-[18px] p-4" style={{ backgroundColor: c.surface }}>
        {/* You + your strategy, now a DTF */}
        <div className="flex items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold" style={{ backgroundColor: c.raised, color: c.onRaised }}>
            You
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="text-[14px] font-semibold leading-[18px]" style={{ color: c.ink }}>
              Your strategy
            </span>
            <span className="text-[12px] leading-[16px]" style={{ color: c.sub }}>
              Now a fund anyone can join
            </span>
          </div>
        </div>

        {/* Strategy line */}
        <div className="mt-4 h-[56px]">
          <Spark d={LINES.up} color={c.line} w="100%" h={56} strokeWidth={2.4} />
        </div>

        {/* Subscribers joining */}
        <div className="mt-4 flex items-center justify-between pt-3" style={{ boxShadow: `inset 0 1px 0 ${c.soft}` }}>
          <span className="text-[12px] uppercase tracking-[0.06em]" style={{ color: c.sub }}>
            Subscribers
          </span>
          <div className="flex h-7 -space-x-2">
            <AnimatePresence initial={false}>
              {SUBSCRIBERS.slice(0, joined).map((s) => (
                <motion.span
                  key={s}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="flex size-7 items-center justify-center rounded-full text-[11px] font-semibold"
                  style={{ backgroundColor: c.line, color: tone !== "dark" ? "#ffffff" : "#0d0f0f", boxShadow: `0 0 0 2px ${c.card}` }}
                >
                  {s}
                </motion.span>
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

const STRATEGIES = [
  { by: "J", name: "Blue-chip index", d: LINES.steady },
  { by: "T", name: "Momentum spot", d: LINES.up },
] as const;

// LPs: pick a strategy from another trader, join it, and your position follows it.
export function LpSubscribeGraphic({ tone = "dark" }: { tone?: Tone }) {
  const c = PALETTE[tone];
  const { ref, step } = useTicker(STRATEGIES.length, 2600);
  const picked = STRATEGIES[step];

  return (
    <div ref={ref} className="mx-auto flex w-full max-w-[320px] flex-col gap-2">
      <ul className="flex flex-col gap-2">
        {STRATEGIES.map((s, i) => {
          const on = i === step;
          return (
            <li key={s.name} className="relative flex items-center gap-3 rounded-[14px] px-3 py-2.5">
              <motion.span
                aria-hidden
                className="absolute inset-0 rounded-[14px]"
                initial={false}
                animate={{ backgroundColor: on ? c.soft : c.surface }}
                transition={{ duration: 0.5, ease: EASE }}
              />
              <span className="relative flex size-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold" style={{ backgroundColor: c.soft, color: c.ink }}>
                {s.by}
              </span>
              <span className="relative min-w-0 flex-1 truncate text-[13px] font-medium" style={{ color: c.ink }}>
                {s.name}
              </span>
              <span className="relative hidden shrink-0 sm:block">
                <Spark d={s.d} color={c.line} w={48} h={18} delay={0.1 * i} strokeWidth={1.6} />
              </span>
              <span className="relative flex w-[64px] shrink-0 justify-end">
                <AnimatePresence mode="wait" initial={false}>
                  {on ? (
                    <motion.span
                      key="on"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.35, ease: EASE }}
                      className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold"
                      style={{ backgroundColor: c.raised, color: c.onRaised }}
                    >
                      <svg viewBox="0 0 16 16" className="size-3" fill="none" aria-hidden>
                        <path d="M3.5 8.5l3 3 6-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      Joined
                    </motion.span>
                  ) : (
                    <motion.span
                      key="off"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                      style={{ color: c.sub, boxShadow: `inset 0 0 0 1px ${c.soft}` }}
                    >
                      Join
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </li>
          );
        })}
      </ul>

      {/* Your position follows the picked strategy */}
      <div className="rounded-[14px] p-3" style={{ backgroundColor: c.surface }}>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[12px] uppercase tracking-[0.06em]" style={{ color: c.sub }}>
            Your position
          </span>
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={picked.name}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="truncate text-[12px] font-medium"
              style={{ color: c.ink }}
            >
              Follows {picked.name}
            </motion.span>
          </AnimatePresence>
        </div>
        <svg viewBox="0 0 124 38" width="100%" height="40" preserveAspectRatio="none" fill="none" aria-hidden className="mt-2 overflow-visible">
          <motion.path
            d={STRATEGIES[0].d}
            initial={false}
            animate={{ d: picked.d }}
            transition={{ duration: 0.9, ease: EASE }}
            stroke={c.line}
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    </div>
  );
}
