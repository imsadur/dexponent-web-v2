"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { EASE } from "./SectionHeading";

// Numbered step timeline from the homepage How it works cards (DESIGN §8.6d): 32px nodes on
// a 1px rail, a green fill that grows to the active step, active node filled green with a
// soft ring. `StepTimeline` is controlled (the How it works card drives it from its scene);
// `AutoStepTimeline` walks itself through the steps while in view and pauses on hover/focus.

export type Step = { number: string; title: string; body: string };

export type TimelineTone = "default" | "dark";

type TimelineProps = {
  steps: Step[];
  tone?: TimelineTone; // dark: on the deep green #01563E card
  play: boolean;
  active: number;
  onSelect: (i: number) => void;
  onRelease: () => void;
};

// Colours per surface: default sits on #0D0F0F panels, dark on the #01563E card (mint accents).
const TONES = {
  default: {
    current: "border-[#3dc486] bg-[#3dc486] text-[#0d0f0f] shadow-[0_0_0_6px_rgba(61,196,134,0.15)]",
    done: "border-[#3dc486]/70 bg-[#0d0f0f] text-[#3dc486]",
    idle: "border-white/15 bg-[#0d0f0f] text-white/50",
    rail: "bg-white/10",
    fill: "bg-[#3dc486]/70",
    fillV: "from-[#3dc486] to-[#3dc486]/40",
    title: ["text-white", "text-white/75"],
    body: ["text-white/80", "text-white/50"],
    hover: "bg-white/[0.03]",
    ring: "focus-visible:ring-[#3dc486]/60",
  },
  dark: {
    current: "border-[#7dffae] bg-[#7dffae] text-[#01563e] shadow-[0_0_0_6px_rgba(125,255,174,0.15)]",
    done: "border-[#7dffae]/70 bg-[#01563e] text-[#7dffae]",
    idle: "border-white/25 bg-[#01563e] text-white/60",
    rail: "bg-white/15",
    fill: "bg-[#7dffae]/70",
    fillV: "from-[#7dffae] to-[#7dffae]/40",
    title: ["text-white", "text-white/80"],
    body: ["text-white/85", "text-white/60"],
    hover: "bg-white/[0.06]",
    ring: "focus-visible:ring-[#7dffae]/60",
  },
} as const;

const nodeClass = (current: boolean, done: boolean, tone: TimelineTone = "default") =>
  `relative z-[1] flex size-[32px] shrink-0 items-center justify-center rounded-full border text-[13px] font-medium tabular-nums transition-all duration-500 ${
    current ? TONES[tone].current : done ? TONES[tone].done : TONES[tone].idle
  }`;

// Horizontal variant: steps side by side under the scene, so the graphic and every step fit in
// one view. Each step owns the rail segment to its right; segments fill green as the scene
// advances. On narrow screens the row scrolls sideways (snap) and follows the active step.
export function HorizontalStepTimeline({ steps, play, active, onSelect, onRelease, tone = "default" }: TimelineProps) {
  const t = TONES[tone];
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || !play || list.scrollWidth <= list.clientWidth) return;
    const item = list.children[active] as HTMLElement | undefined;
    if (item) list.scrollTo({ left: item.offsetLeft - list.offsetLeft, behavior: "smooth" });
  }, [active, play]);

  return (
    <ol
      ref={listRef}
      onMouseLeave={onRelease}
      className="-mx-5 flex snap-x snap-mandatory overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:grid lg:snap-none lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
      style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}
    >
      {steps.map((step, i) => {
        const done = play && i <= active;
        const current = play && i === active;
        const last = i === steps.length - 1;
        return (
          <motion.li
            key={step.number}
            className="w-[78%] shrink-0 snap-start sm:w-[46%] lg:w-auto"
            initial={{ opacity: 0, y: 10 }}
            animate={play ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.6, ease: EASE, delay: 0.15 + i * 0.08 }}
          >
            <button
              type="button"
              onMouseEnter={() => onSelect(i)}
              onFocus={() => onSelect(i)}
              onClick={() => onSelect(i)}
              onBlur={onRelease}
              aria-current={current ? "step" : undefined}
              className={`flex h-full w-full flex-col gap-4 rounded-[10px] p-3 text-left outline-none transition-colors duration-300 focus-visible:ring-1 ${t.ring} ${
                current ? t.hover : ""
              }`}
            >
              <span className="flex w-full items-center">
                <span className={nodeClass(current, done, tone)}>{step.number}</span>
                {!last && (
                  <span aria-hidden className={`relative ml-3 h-px flex-1 ${t.rail}`}>
                    <motion.span
                      className={`absolute inset-0 block origin-left ${t.fill}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: play && i < active ? 1 : 0 }}
                      transition={{ duration: 0.5, ease: EASE }}
                    />
                  </span>
                )}
              </span>
              <span className="flex min-w-0 flex-col gap-1 pr-2">
                <span className={`text-[17px] font-semibold leading-[23px] transition-colors duration-300 ${current ? t.title[0] : t.title[1]}`}>
                  {step.title}
                </span>
                <span className={`text-[15px] font-light leading-[22px] transition-colors duration-300 ${current ? t.body[0] : t.body[1]}`}>
                  {step.body}
                </span>
              </span>
            </button>
          </motion.li>
        );
      })}
    </ol>
  );
}

export default function StepTimeline({
  steps,
  play,
  active,
  onSelect,
  onRelease,
  compact = false,
  tone = "default",
}: TimelineProps & { compact?: boolean }) {
  const t = TONES[tone];
  const progress = steps.length > 1 ? active / (steps.length - 1) : 1;

  return (
    <ol className="relative flex flex-col" onMouseLeave={onRelease}>
      {/* Rail: faint track plus a green fill that follows the active step. Runs node centre to node centre. */}
      <span aria-hidden className={`absolute left-[15px] w-px ${t.rail} ${compact ? "bottom-[28px] top-[28px]" : "bottom-[34px] top-[34px]"}`}>
        <motion.span
          className={`absolute inset-x-0 top-0 block h-full origin-top bg-gradient-to-b ${t.fillV}`}
          initial={{ scaleY: 0 }}
          animate={{ scaleY: play ? progress : 0 }}
          transition={{ type: "spring", stiffness: 120, damping: 22 }}
        />
      </span>

      {steps.map((step, i) => {
        const done = play && i <= active;
        const current = play && i === active;
        return (
          <motion.li
            key={step.number}
            initial={{ opacity: 0, x: -12 }}
            animate={play ? { opacity: 1, x: 0 } : undefined}
            transition={{ duration: 0.6, ease: EASE, delay: 0.15 + i * 0.08 }}
          >
            <button
              type="button"
              onMouseEnter={() => onSelect(i)}
              onFocus={() => onSelect(i)}
              onBlur={onRelease}
              aria-current={current ? "step" : undefined}
              className={`relative flex w-full items-start gap-4 rounded-[10px] ${compact ? "py-[12px]" : "py-[18px]"} pr-3 text-left outline-none transition-colors duration-300 focus-visible:ring-1 ${t.ring} ${
                current ? t.hover : ""
              }`}
            >
              <span className={nodeClass(current, done, tone)}>
                {step.number}
              </span>
              <span className="flex min-w-0 flex-col gap-1 pt-[3px]">
                <span
                  className={`text-[18px] font-semibold leading-[24px] transition-colors duration-300 ${
                    current ? t.title[0] : t.title[1]
                  }`}
                >
                  {step.title}
                </span>
                <span
                  className={`text-[15px] font-light leading-[22px] transition-colors duration-300 sm:text-[16px] sm:leading-[24px] ${
                    current ? t.body[0] : t.body[1]
                  }`}
                >
                  {step.body}
                </span>
              </span>
            </button>
          </motion.li>
        );
      })}
    </ol>
  );
}

export function AutoStepTimeline({ steps, interval = 2.8 }: { steps: Step[]; interval?: number }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const play = useInView(ref, { once: true, margin: "-80px" });
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);
  const next = useCallback(() => setActive((a) => (a + 1) % steps.length), [steps.length]);

  useEffect(() => {
    if (!play || hold || reduceMotion) return;
    const id = window.setInterval(next, interval * 1000);
    return () => window.clearInterval(id);
  }, [play, hold, reduceMotion, next, interval]);

  return (
    <div ref={ref}>
      <StepTimeline
        steps={steps}
        play={play}
        active={active}
        onSelect={(i) => {
          setHold(true);
          setActive(i);
        }}
        onRelease={() => setHold(false)}
      />
    </div>
  );
}
