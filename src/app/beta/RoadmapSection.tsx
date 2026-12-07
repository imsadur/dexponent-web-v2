"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
  type Transition,
} from "framer-motion";
import { GeistSans } from "geist/font/sans";
import { BETA_PAGE } from "../../lib/content";
import { EASE, SectionHeader, VIEWPORT } from "../../components/ui/SectionHeading";
import SliderDots from "../../components/ui/SliderDots";

// Roadmap on the green band (#071E14, same as the DTF types section) as a 3D cylinder seen from
// the inside: one card per asset class on a curved wall, the centred card flat to the viewer and
// the side cards turned in and nearer (larger). Drag (mouse or touch), swipe a trackpad sideways,
// use the pill pager under it (same as DTF types), or ← → when focused; it springs to the nearest card. The ends
// rubber-band (a roadmap has an order, so it does not loop). It spins in from the right the
// first time it scrolls into view. Each card keeps its animated icon (coin flip, candles
// breathing, seal turning, shine across the gold bars, orbiting dots).

// Card colour per asset class; icons and copy are drawn in INK on top.
const INK = "#0d1a14";
const ACCENT: Record<string, string> = {
  crypto: "#3dc486",
  equities: "#6fd6e6",
  bonds: "#c3a6ff",
  gold: "#ffd36b",
  more: "#9fb8ad",
};

const draw = (delay: number) => ({
  initial: { pathLength: 0, opacity: 0 },
  whileInView: { pathLength: 1, opacity: 1 },
  viewport: VIEWPORT,
  transition: { duration: 1.1, ease: EASE, delay } as Transition,
});

function Icon({ id, color, loop }: { id: string; color: string; loop: boolean }) {
  const s = { stroke: color, strokeWidth: 1.6, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const forever = (duration: number, extra: Transition = {}): Transition => ({ duration, repeat: Infinity, ease: "easeInOut", ...extra });
  switch (id) {
    case "crypto":
      // Coin that flips on its vertical axis, with a second coin behind.
      return (
        <svg viewBox="0 0 48 48" className="size-full" aria-hidden>
          <motion.circle cx="30" cy="20" r="11" {...s} opacity={0.35} {...draw(0.1)} />
          <motion.g
            style={{ originX: "20px", originY: "28px" }}
            animate={loop ? { scaleX: [1, 0.15, 1] } : undefined}
            transition={forever(3.2, { repeatDelay: 1.2 })}
          >
            <motion.circle cx="20" cy="28" r="12" {...s} fill={`${color}22`} {...draw(0)} />
            <motion.path d="M17 21.5v13M21 21.5v13M15.5 23.5h6.5a3 3 0 0 1 0 6h-6.5h7a3 3 0 0 1 0 6h-7" {...s} strokeWidth={1.5} {...draw(0.35)} />
          </motion.g>
        </svg>
      );
    case "equities":
      // Candles breathing up and down over a rising trend line.
      return (
        <svg viewBox="0 0 48 48" className="size-full" aria-hidden>
          <motion.path d="M6 38h36" {...s} opacity={0.4} {...draw(0)} />
          {[
            { x: 13, y: 22, h: 12 },
            { x: 22, y: 17, h: 14 },
            { x: 31, y: 11, h: 15 },
          ].map((c, i) => (
            <motion.g
              key={i}
              style={{ originX: `${c.x}px`, originY: `${c.y + c.h}px` }}
              animate={loop ? { scaleY: [1, 0.72, 1.08, 1] } : undefined}
              transition={forever(2.4, { delay: i * 0.3 })}
            >
              <motion.path d={`M${c.x} ${c.y - 4}v${c.h + 8}`} {...s} strokeWidth={1.2} opacity={0.6} {...draw(0.1 + i * 0.12)} />
              <motion.rect x={c.x - 3} y={c.y} width="6" height={c.h} rx="1.2" {...s} fill={`${color}33`} {...draw(0.2 + i * 0.12)} />
            </motion.g>
          ))}
          <motion.path d="M8 33 L18 26 L26 28 L40 14" {...s} strokeWidth={1.4} strokeDasharray="2 3" {...draw(0.55)} />
        </svg>
      );
    case "bonds":
      // Certificate with a seal whose dashed ring turns.
      return (
        <svg viewBox="0 0 48 48" className="size-full" aria-hidden>
          <motion.rect x="6" y="9" width="30" height="24" rx="3" {...s} fill={`${color}18`} {...draw(0)} />
          <motion.path d="M11 16h16M11 21h12M11 26h9" {...s} opacity={0.7} {...draw(0.25)} />
          <motion.g style={{ originX: "34px", originY: "32px" }} animate={loop ? { rotate: 360 } : undefined} transition={{ duration: 9, repeat: Infinity, ease: "linear" }}>
            <motion.circle cx="34" cy="32" r="7.5" {...s} strokeDasharray="2.5 2.5" {...draw(0.4)} />
          </motion.g>
          <motion.circle cx="34" cy="32" r="3.5" {...s} fill={`${color}55`} {...draw(0.5)} />
          <motion.path d="M31 38.5l-1.5 5 4.5-2 4.5 2-1.5-5" {...s} strokeWidth={1.3} {...draw(0.6)} />
        </svg>
      );
    case "gold":
      // Stacked bars with a light sweep across them.
      return (
        <svg viewBox="0 0 48 48" className="size-full" aria-hidden>
          <defs>
            <clipPath id="dex-gold-clip">
              <path d="M8 36l3-9h11l3 9zM23 36l3-9h11l3 9zM15.5 26l3-9h11l3 9z" />
            </clipPath>
            <linearGradient id="dex-gold-shine" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.75" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
          </defs>
          <motion.path d="M8 36l3-9h11l3 9z" {...s} fill={`${color}33`} {...draw(0)} />
          <motion.path d="M23 36l3-9h11l3 9z" {...s} fill={`${color}33`} {...draw(0.12)} />
          <motion.path d="M15.5 26l3-9h11l3 9z" {...s} fill={`${color}44`} {...draw(0.24)} />
          <g clipPath="url(#dex-gold-clip)">
            <motion.rect
              y="14"
              width="10"
              height="26"
              fill="url(#dex-gold-shine)"
              transform="skewX(-20)"
              initial={{ x: -10 }}
              animate={loop ? { x: [-10, 56] } : undefined}
              transition={forever(2.2, { repeatDelay: 1.6, ease: "easeInOut" })}
            />
          </g>
        </svg>
      );
    default:
      // Dots orbiting a core: more asset classes to come.
      return (
        <svg viewBox="0 0 48 48" className="size-full" aria-hidden>
          <motion.circle cx="24" cy="24" r="14" {...s} opacity={0.35} strokeDasharray="2 4" {...draw(0)} />
          <motion.circle cx="24" cy="24" r="4.5" {...s} fill={`${color}44`} {...draw(0.2)} />
          <motion.g style={{ originX: "24px", originY: "24px" }} animate={loop ? { rotate: 360 } : undefined} transition={{ duration: 7, repeat: Infinity, ease: "linear" }}>
            {[0, 120, 240].map((a) => (
              <circle
                key={a}
                // Rounded so server and client render identical attributes (no hydration mismatch).
                cx={Math.round((24 + 14 * Math.cos((a * Math.PI) / 180)) * 100) / 100}
                cy={Math.round((24 + 14 * Math.sin((a * Math.PI) / 180)) * 100) / 100}
                r="2.4"
                fill={color}
              />
            ))}
          </motion.g>
        </svg>
      );
  }
}

type Item = (typeof BETA_PAGE.roadmap.items)[number];
type Geo = { cardW: number; cardH: number; step: number; r: number; persp: number; pxPerStep: number };

// Cylinder for a stage `w` wide: the arc between neighbouring cards equals card + gap, so the
// radius follows from the angle step. Phones show one card with slivers of its neighbours.
function geometry(w: number): Geo {
  const phone = w < 640;
  const cardW = phone ? 212 : 260;
  const gap = phone ? 16 : 26;
  const step = phone ? 32 : 24; // degrees between cards
  return { cardW, cardH: phone ? 306 : 342, step, r: (cardW + gap) / ((step * Math.PI) / 180), persp: phone ? 900 : 1300, pxPerStep: cardW + gap };
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
// Past either end the wall follows the pointer at a third of the speed.
const rubber = (v: number, max: number) => (v < 0 ? v * 0.35 : v > max ? max + (v - max) * 0.35 : v);

function RoadmapCard({
  item,
  i,
  n,
  pos,
  geo,
  size,
  active,
  reduce,
  onPick,
}: {
  item: Item;
  i: number;
  n: number;
  pos: MotionValue<number>;
  geo: MotionValue<Geo>;
  size: Geo;
  active: boolean;
  reduce: boolean;
  onPick: (i: number) => void;
}) {
  const color = ACCENT[item.id] ?? "#9fb8ad";
  // Computed form: re-runs whenever pos or geo changes.
  const transform = useTransform(() => {
    const G = geo.get();
    const a = -(i - pos.get()) * G.step;
    return `translate(-50%, -50%) translateZ(${G.r}px) rotateY(${a}deg) translateZ(${-G.r}px)`;
  });
  // Full strength up to ~1.6 cards from the centre, gone by 2.5.
  const opacity = useTransform(pos, (p) => clamp(1 - (Math.abs(i - p) - 1.6) / 0.9, 0, 1));
  const visibility = useTransform(opacity, (o) => (o < 0.02 ? "hidden" : "visible"));
  // Side cards are nearer the viewer, so they stack above the centre.
  const zIndex = useTransform(pos, (p) => Math.round(10 + Math.abs(i - p) * 10));

  return (
    <motion.li
      data-index={i}
      aria-current={active ? "true" : undefined}
      aria-label={`${i + 1} of ${n}: ${item.label}, ${item.status}`}
      className="absolute left-1/2 top-1/2 [backface-visibility:hidden] [will-change:transform]"
      style={{ transform, opacity, visibility, zIndex, width: size.cardW, height: size.cardH }}
      onClick={() => onPick(i)}
    >
      {/* Solid card in the asset's colour, dark copy; no border or shadow. Only the live
          asset carries a tag. */}
      <div
        className="flex size-full cursor-grab flex-col justify-between rounded-[20px] px-5 py-6 transition-[filter] duration-500 hover:brightness-[1.06] active:cursor-grabbing sm:px-6 sm:py-[29px]"
        style={{ backgroundColor: color }}
      >
        <div className="flex items-start justify-between">
          <div className="flex size-[58px] items-center justify-center rounded-[14px] bg-[#0d0f0f]/[0.08] p-[10px]">
            <Icon id={item.id} color={INK} loop={!reduce} />
          </div>
          <span className="text-[14px] tabular-nums text-[#0d0f0f]/45">{String(i + 1).padStart(2, "0")}</span>
        </div>
        <div className="flex flex-col items-start gap-3">
          {item.live && (
            <span className="flex items-center gap-[6px] rounded-full bg-[#0d0f0f] px-3 py-[3px] text-[12px] uppercase tracking-[0.06em] text-[#3dc486]">
              <span className="live-dot text-[9px]" aria-hidden>●</span>
              {item.status}
            </span>
          )}
          <h3 className="text-[20px] font-semibold leading-[26px] tracking-normal text-[#0d0f0f] [font-family:inherit] [font-variation-settings:normal] sm:text-[22px] sm:leading-[30px]">
            {item.label}
          </h3>
          <p className="text-[14px] leading-[21px] text-[#0d0f0f]/75 sm:text-[15px] sm:leading-[22px]">{item.body}</p>
        </div>
      </div>
    </motion.li>
  );
}

function RoadmapCylinder({ items }: { items: readonly Item[] }) {
  const n = items.length;
  const max = n - 1;
  const start = Math.floor(max / 2); // centre card: every card visible on desktop
  const reduce = !!useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { once: true, margin: "-80px" });

  const [size, setSize] = useState<Geo>(() => geometry(1440));
  const geo = useMotionValue<Geo>(size);
  const pos = useMotionValue(reduce ? start : start - 2.6); // before it spins in
  const [active, setActive] = useState(start);
  const target = useRef(start);
  const anim = useRef<AnimationPlaybackControls | null>(null);

  useMotionValueEvent(pos, "change", (v) => setActive(clamp(Math.round(v), 0, max)));

  const go = useCallback(
    (t: number, soft = false) => {
      target.current = clamp(t, 0, max);
      anim.current?.stop();
      anim.current = animate(
        pos,
        target.current,
        reduce ? { duration: 0 } : soft ? { type: "spring", stiffness: 60, damping: 18 } : { type: "spring", stiffness: 170, damping: 26 },
      );
    },
    [max, pos, reduce],
  );

  // Spin in the first time it is on screen.
  useEffect(() => {
    if (inView) go(start, true);
  }, [inView, go, start]);

  // Geometry follows the stage width.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const g = geometry(e.contentRect.width);
      geo.set(g);
      setSize(g);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [geo]);

  // Sideways trackpad swipe / shift-wheel turns the wall; vertical scrolling passes through.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    let settle = 0;
    const onWheel = (e: WheelEvent) => {
      const dx = e.deltaX || (e.shiftKey ? e.deltaY : 0);
      if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY) || Math.abs(dx) < 1) return;
      e.preventDefault();
      anim.current?.stop();
      pos.set(rubber(clamp(pos.get() + dx / geo.get().pxPerStep, -0.6, max + 0.6), max));
      window.clearTimeout(settle);
      settle = window.setTimeout(() => go(Math.round(pos.get())), 140);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.clearTimeout(settle);
    };
  }, [geo, go, max, pos]);

  // Pointer drag: the wall follows the pointer, then flings to the nearest card.
  const drag = useRef<{ id: number; x: number; p: number; lastX: number; lastT: number; v: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    anim.current?.stop();
    suppressClick.current = false;
    drag.current = { id: e.pointerId, x: e.clientX, p: pos.get(), lastX: e.clientX, lastT: e.timeStamp, v: 0, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!d.moved) return;
    const dt = Math.max(1, e.timeStamp - d.lastT);
    d.v = 0.8 * ((e.clientX - d.lastX) / dt) + 0.2 * d.v;
    d.lastX = e.clientX;
    d.lastT = e.timeStamp;
    pos.set(rubber(d.p - dx / geo.get().pxPerStep, max));
  };
  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) {
      // A plain press: if nothing picks a card, settle where we are.
      if (Math.abs(pos.get() - target.current) > 0.01) go(Math.round(pos.get()));
      return;
    }
    suppressClick.current = true;
    // Fling: carry on ~200ms at the release speed, at most two cards.
    const fling = clamp((-d.v * 200) / geo.get().pxPerStep, -2, 2);
    go(Math.round(pos.get() + fling));
  };
  const pick = (i: number) => {
    if (suppressClick.current) return;
    go(i);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      go(target.current + (e.key === "ArrowLeft" ? -1 : 1));
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      go(e.key === "Home" ? 0 : max);
    }
  };

  const stageH = Math.ceil(size.cardH * 1.32);
  return (
    <div role="region" aria-roledescription="carousel" aria-label="Roadmap" onKeyDown={onKeyDown}>
      <div
        ref={stageRef}
        tabIndex={0}
        className="relative w-full touch-pan-y select-none overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3dc486]/60"
        style={{
          height: stageH,
          WebkitMaskImage: "linear-gradient(90deg, transparent 0, #000 7%, #000 93%, transparent 100%)",
          maskImage: "linear-gradient(90deg, transparent 0, #000 7%, #000 93%, transparent 100%)",
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        {/* Perspective on the list itself: it only reaches direct children (the cards). */}
        <ol className="absolute inset-0 m-0 list-none p-0" style={{ perspective: size.persp }}>
          {items.map((item, i) => (
            <RoadmapCard key={item.id} item={item} i={i} n={n} pos={pos} geo={geo} size={size} active={i === active} reduce={reduce} onPick={pick} />
          ))}
        </ol>
      </div>

      <div className="page-container mt-8 flex flex-col items-center lg:mt-10">
        {/* Same pill pager as DTF types */}
        <SliderDots labels={items.map((it) => it.label)} active={active} onSelect={go} ariaLabel="Choose a roadmap item" />
        <p className="sr-only" aria-live="polite">
          {`${active + 1} of ${n}: ${items[active].label}, ${items[active].status}`}
        </p>
      </div>
    </div>
  );
}

export default function RoadmapSection() {
  const R = BETA_PAGE.roadmap;
  return (
    <section className={`${GeistSans.className} relative overflow-hidden bg-[#071e14] section-y`}>
      <div className="page-container">
        <SectionHeader mark={false} eyebrow={R.eyebrow} headingLines={[R.heading]} aside={R.body} />
      </div>
      <RoadmapCylinder items={R.items} />
    </section>
  );
}
