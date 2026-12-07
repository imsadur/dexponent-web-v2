"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { CoveredContext } from "../../lib/covered";

// Stacked cards: every card is sticky just below the floating nav, so while the reader scrolls
// the next card slides up and covers the one before it (a deck of cards). A card that is being
// covered eases back a little (scale + dim) so the new one reads as on top.
//
// Desktop only (lg+): on phones a card (copy + graphic + steps) is taller than the screen, so
// the next card would cover it before its graphic is seen; there the cards simply follow
// each other.
//
// Progress for card i is measured on an in-flow marker placed right before card i + 1: a sticky
// element reports its stuck position, which would freeze the progress.

const STEP_PX = 14; // each card sticks a little lower than the one before, so their edges peek out
const BOTTOM_GAP = 24; // room kept under a stuck card

function StackItem({
  children,
  index,
  last,
  next,
  top,
  maxLift = 0,
}: {
  children: React.ReactNode;
  index: number;
  last: boolean;
  next: React.RefObject<HTMLDivElement | null>;
  top?: number;
  maxLift?: number;
}) {
  const reduce = useReducedMotion();
  const [stack, setStack] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setStack(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const still = last || !!reduce || !stack;
  // A card taller than the room under the stick line sticks up to maxLift px higher (only its
  // own top padding slides under the pinned header), so its bottom stays on screen.
  const self = useRef<HTMLDivElement>(null);
  const [lift, setLift] = useState(0);
  useEffect(() => {
    const el = self.current;
    if (!el || !maxLift) return;
    const update = () => {
      const base = (top ?? 124) + index * STEP_PX;
      setLift(Math.max(0, Math.min(maxLift, base + el.offsetHeight + BOTTOM_GAP - window.innerHeight)));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [top, index, maxLift]);
  // 0 when the next card enters from the bottom of the viewport, 1 when it reaches the top (or,
  // under a pinned header, the line the cards stick at).
  const { scrollYProgress } = useScroll({ target: next, offset: ["start end", top ? `start ${top}px` : "start start"] });
  const scale = useTransform(scrollYProgress, (v) => 1 - Math.min(1, v) * 0.06);
  const dim = useTransform(scrollYProgress, (v) => Math.min(1, v) * 0.55);
  // Fully covered once the next card has reached the top: pause this card's scene.
  const [covered, setCovered] = useState(false);
  useEffect(() => setCovered(scrollYProgress.get() >= 1), [scrollYProgress]);
  useMotionValueEvent(scrollYProgress, "change", (v) => setCovered(v >= 1));

  return (
    <motion.div
      ref={self}
      style={{ top: `calc(var(--stack-top) + ${index * STEP_PX - lift}px)`, scale: still ? 1 : scale, transformOrigin: "50% 0%" }}
      className="relative lg:sticky"
    >
      <CoveredContext.Provider value={!still && covered}>{children}</CoveredContext.Provider>
      {/* Dims the card as the next one covers it. */}
      {!still && (
        <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 rounded-[16px] bg-black" />
      )}
    </motion.div>
  );
}

export default function StackedCards({
  children,
  className = "",
  top,
  maxLift,
}: {
  children: React.ReactNode;
  className?: string;
  top?: number; // px from the viewport top where cards stick (desktop), e.g. below a pinned header
  maxLift?: number; // how far a too-tall card may stick above that line (keep ≤ its top padding)
}) {
  const items = React.Children.toArray(children);
  const rootRef = useRef<HTMLDivElement>(null);
  // markers[i] sits in normal flow right before card i (none before the first card).
  const markers = useRef<React.RefObject<HTMLDivElement | null>[]>([]);
  if (markers.current.length !== items.length) markers.current = items.map(() => React.createRef<HTMLDivElement>());

  return (
    <div
      ref={rootRef}
      style={top ? ({ "--stack-top": `${top}px` } as React.CSSProperties) : undefined}
      className={`flex flex-col gap-6 [--stack-top:88px] lg:gap-10 lg:[--stack-top:124px] ${className}`}
    >
      {items.map((child, i) => (
        <React.Fragment key={i}>
          {/* Zero-height marker; it pulls itself back by one gap so the spacing stays the same. */}
          {i > 0 && <div ref={markers.current[i]} aria-hidden className="-mt-6 h-0 lg:-mt-10" />}
          <StackItem index={i} last={i === items.length - 1} next={i < items.length - 1 ? markers.current[i + 1] : rootRef} top={top} maxLift={maxLift}>
            {child}
          </StackItem>
        </React.Fragment>
      ))}
    </div>
  );
}
