"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { EASE } from "./SectionHeading";

// Numbered step timeline from the homepage How it works cards (DESIGN §8.6d): 32px nodes on
// a 1px rail, a green fill that grows to the active step, active node filled green with a
// soft ring. `StepTimeline` is controlled (the How it works card drives it from its scene);
// `AutoStepTimeline` walks itself through the steps while in view and pauses on hover/focus.

export type Step = { number: string; title: string; body: string };

type TimelineProps = {
  steps: Step[];
  play: boolean;
  active: number;
  onSelect: (i: number) => void;
  onRelease: () => void;
};

const nodeClass = (current: boolean, done: boolean) =>
  `relative z-[1] flex size-[32px] shrink-0 items-center justify-center rounded-full border text-[13px] font-medium tabular-nums transition-all duration-500 ${
    current
      ? "border-[#3dc486] bg-[#3dc486] text-[#0d0f0f] shadow-[0_0_0_6px_rgba(61,196,134,0.15)]"
      : done
        ? "border-[#3dc486]/70 bg-[#0d0f0f] text-[#3dc486]"
        : "border-white/15 bg-[#0d0f0f] text-white/50"
  }`;

// Horizontal variant: steps side by side under the scene, so the graphic and every step fit in
// one view. Each step owns the rail segment to its right; segments fill green as the scene
// advances. On narrow screens the row scrolls sideways (snap) and follows the active step.
export function HorizontalStepTimeline({ steps, play, active, onSelect, onRelease }: TimelineProps) {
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
              className={`flex h-full w-full flex-col gap-4 rounded-[10px] p-3 text-left outline-none transition-colors duration-300 focus-visible:ring-1 focus-visible:ring-[#3dc486]/60 ${
                current ? "bg-white/[0.04]" : ""
              }`}
            >
              <span className="flex w-full items-center">
                <span className={nodeClass(current, done)}>{step.number}</span>
                {!last && (
                  <span aria-hidden className="relative ml-3 h-px flex-1 bg-white/10">
                    <motion.span
                      className="absolute inset-0 block origin-left bg-[#3dc486]/70"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: play && i < active ? 1 : 0 }}
                      transition={{ duration: 0.5, ease: EASE }}
                    />
                  </span>
                )}
              </span>
              <span className="flex min-w-0 flex-col gap-1 pr-2">
                <span className={`text-[17px] font-semibold leading-[23px] transition-colors duration-300 ${current ? "text-white" : "text-white/75"}`}>
                  {step.title}
                </span>
                <span className={`text-[15px] font-light leading-[22px] transition-colors duration-300 ${current ? "text-white/80" : "text-white/55"}`}>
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
}: TimelineProps & { compact?: boolean }) {
  const progress = steps.length > 1 ? active / (steps.length - 1) : 1;

  return (
    <ol className="relative flex flex-col" onMouseLeave={onRelease}>
      {/* Rail: faint track plus a green fill that follows the active step. Runs node centre to node centre. */}
      <span aria-hidden className={`absolute left-[15px] w-px bg-white/10 ${compact ? "bottom-[28px] top-[28px]" : "bottom-[34px] top-[34px]"}`}>
        <motion.span
          className="absolute inset-x-0 top-0 block h-full origin-top bg-gradient-to-b from-[#3dc486] to-[#3dc486]/40"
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
              className={`relative flex w-full items-start gap-4 rounded-[10px] ${compact ? "py-[12px]" : "py-[18px]"} pr-3 text-left outline-none transition-colors duration-300 focus-visible:ring-1 focus-visible:ring-[#3dc486]/60 ${
                current ? "bg-white/[0.03]" : ""
              }`}
            >
              <span
                className={`relative z-[1] flex size-[32px] shrink-0 items-center justify-center rounded-full border text-[13px] font-medium tabular-nums transition-all duration-500 ${
                  current
                    ? "border-[#3dc486] bg-[#3dc486] text-[#0d0f0f] shadow-[0_0_0_6px_rgba(61,196,134,0.15)]"
                    : done
                      ? "border-[#3dc486]/70 bg-[#0d0f0f] text-[#3dc486]"
                      : "border-white/15 bg-[#0d0f0f] text-white/50"
                }`}
              >
                {step.number}
              </span>
              <span className="flex min-w-0 flex-col gap-1 pt-[3px]">
                <span
                  className={`text-[18px] font-semibold leading-[24px] transition-colors duration-300 ${
                    current ? "text-white" : "text-white/75"
                  }`}
                >
                  {step.title}
                </span>
                <span
                  className={`text-[15px] font-light leading-[22px] transition-colors duration-300 sm:text-[16px] sm:leading-[24px] ${
                    current ? "text-white/80" : "text-white/50"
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
