"use client";

import React, { useEffect, useRef, useState } from "react";
import { GeistSans } from "geist/font/sans";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, type Variants } from "framer-motion";
import { EASE, SectionEyebrow } from "./SectionHeading";
import SliderDots from "./SliderDots";

// One item on screen at a time, picked from a big name list (DTF types, Who's involved).
// Desktop (lg+): the section pins for one segment of scroll per item; scrolling advances the
// active item, the list on the left (active white, others 20%) and the slider dots follow, and
// clicking a name or dot scrolls to it. Below lg: no pinning; names become tabs with an accent
// underline, the panel can be swiped, dots underneath.
// The caller renders the panel for an index (`renderPanel`); `usePanelVariants` gives the
// shared enter/exit motion (visual wipes in from the scroll direction, copy rises and un-blurs).

export function useIsDesktop() {
  const [desk, setDesk] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setDesk(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return desk;
}

export const textParent: Variants = {
  enter: { transition: { staggerChildren: 0.06, delayChildren: 0.12 } },
  exit: { transition: { staggerChildren: 0.02 } },
};

export function usePanelVariants(dir: number) {
  const reduce = useReducedMotion();
  const wipeFrom = dir >= 0 ? "inset(100% 0% 0% 0% round 12px)" : "inset(0% 0% 100% 0% round 12px)";
  const visual: Variants = reduce
    ? { initial: { opacity: 0 }, enter: { opacity: 1, transition: { duration: 0.3 } }, exit: { opacity: 0, transition: { duration: 0.2 } } }
    : {
        initial: { clipPath: wipeFrom, opacity: 1 },
        enter: { clipPath: "inset(0% 0% 0% 0% round 12px)", opacity: 1, transition: { duration: 0.9, ease: EASE } },
        exit: { opacity: 0, scale: 0.97, filter: "blur(6px)", transition: { duration: 0.45, ease: EASE } },
      };
  const zoom: Variants = reduce ? {} : { initial: { scale: 1.12 }, enter: { scale: 1, transition: { duration: 1.2, ease: EASE } }, exit: {} };
  const line: Variants = reduce
    ? { initial: { opacity: 0 }, enter: { opacity: 1, transition: { duration: 0.3 } }, exit: { opacity: 0, transition: { duration: 0.15 } } }
    : {
        initial: { opacity: 0, y: 22 * (dir >= 0 ? 1 : -1), filter: "blur(8px)" },
        enter: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: EASE } },
        exit: { opacity: 0, y: -14 * (dir >= 0 ? 1 : -1), filter: "blur(6px)", transition: { duration: 0.3, ease: EASE } },
      };
  return { visual, zoom, line, textParent };
}

export type PanelArgs = { index: number; dir: number; desktop: boolean };

type Props = {
  id: string; // prefix for ids (tabs ↔ panels)
  title: string; // section H2 (screen-reader only; the name list is the visual heading)
  eyebrow: string;
  labels: string[];
  accents: string[];
  renderPanel: (a: PanelArgs) => React.ReactNode; // must render a motion element with initial/animate/exit = "initial"/"enter"/"exit" and [grid-area:1/1]; on desktop it gets the full stage height (h-full) to fill
  panelMaxWidth?: number;
  // Desktop: list and panel as one block centred on the page (max 1152px, panel at its right
  // edge) instead of two halves of the full-width container.
  centered?: boolean;
  segmentVh?: number; // scroll length per item while pinned
  className?: string; // section background etc.
};

function NameList({ id, labels, accents, active, onSelect, lg }: { id: string; labels: string[]; accents: string[]; active: number; onSelect: (i: number) => void; lg: boolean }) {
  // Reveal driven by the list itself (names start clipped out of view, so they can't observe
  // their own visibility).
  const ref = useRef<HTMLDivElement>(null);
  const shown = useInView(ref, { once: true, margin: "-60px" });
  return (
    <div ref={ref} role="tablist" aria-label={id} className={lg ? "flex flex-col items-start gap-4" : "flex flex-wrap items-baseline gap-x-6 gap-y-1"}>
      {labels.map((label, i) => {
        const on = i === active;
        return (
          <span key={label} className="block overflow-hidden pb-[2px]">
            <motion.button
              type="button"
              role="tab"
              aria-selected={on}
              aria-controls={`${id}-panel-${i}`}
              onClick={() => onSelect(i)}
              initial={{ y: "105%" }}
              animate={{ y: shown ? "0%" : "105%" }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.1 + i * 0.08 }}
              className={`relative block text-left font-medium text-white transition-opacity duration-500 focus-visible:outline-none ${
                lg ? "text-[48px] leading-[58px]" : "text-[28px] leading-[40px]"
              } ${on ? "opacity-100" : "opacity-20 hover:opacity-50 focus-visible:opacity-60"}`}
            >
              {label}
              {!lg && (
                <span
                  aria-hidden
                  className={`absolute bottom-0 left-0 h-[2px] w-full origin-left rounded-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${on ? "scale-x-100" : "scale-x-0"}`}
                  style={{ backgroundColor: accents[i] }}
                />
              )}
            </motion.button>
          </span>
        );
      })}
    </div>
  );
}

function PanelStack({ active, dir, desktop, accent, renderPanel }: { active: number; dir: number; desktop: boolean; accent: string; renderPanel: Props["renderPanel"] }) {
  return (
    <div className="relative h-full">
      {/* Accent glow behind the panel; its colour eases between items. */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[18%] h-[46%] w-[80%] -translate-x-1/2 rounded-full opacity-30 blur-[90px] transition-[background-color] duration-700"
        style={{ backgroundColor: accent }}
      />
      {/* Entering and exiting panels share one grid cell so the swap never jumps. */}
      <div className="relative grid h-full grid-rows-[minmax(0,1fr)]">
        <AnimatePresence initial={false}>
          <React.Fragment key={active}>{renderPanel({ index: active, dir, desktop })}</React.Fragment>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Pinned(p: Props) {
  const n = p.labels.length;
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
  const jumping = useRef<number | null>(null);
  const jumpTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const next = Math.min(n - 1, Math.max(0, Math.floor(v * n)));
    // While a click is scrolling us there, don't flash the items in between.
    if (jumping.current !== null) {
      if (next !== jumping.current) return;
      jumping.current = null;
    }
    setActive((cur) => {
      if (next !== cur) setDir(next > cur ? 1 : -1);
      return next;
    });
  });

  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el || i === active) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const run = el.offsetHeight - window.innerHeight;
    jumping.current = i;
    setDir(i > active ? 1 : -1);
    setActive(i);
    clearTimeout(jumpTimer.current);
    jumpTimer.current = setTimeout(() => (jumping.current = null), 1400);
    window.scrollTo({ top: top + ((i + 0.08) / n) * run, behavior: "smooth" });
  };

  return (
    <div ref={trackRef} className="relative" style={{ height: `calc(100svh + ${n * (p.segmentVh ?? 85)}svh)` }}>
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* The site's 160px section padding above and below (less on short screens, so the content
            still fits); the panel fills the height between, its visual taking up the slack. */}
        <div className="page-container flex h-full items-stretch py-[clamp(64px,calc((100svh-560px)/2),var(--section-y))]">
          <div
            className={
              p.centered
                ? "mx-auto grid w-full max-w-[1152px] grid-cols-[minmax(0,1fr)_auto] items-stretch gap-16"
                : "grid w-full grid-cols-2 items-stretch"
            }
          >
            <div className={`flex flex-col gap-[72px] ${p.centered ? "" : "pr-10"}`}>
              <SectionEyebrow mark={false}>{p.eyebrow}</SectionEyebrow>
              <NameList id={p.id} labels={p.labels} accents={p.accents} active={active} onSelect={goTo} lg />
              <SliderDots labels={p.labels} active={active} onSelect={goTo} ariaLabel={`Choose: ${p.eyebrow}`} />
            </div>
            <div className="w-full" style={{ maxWidth: p.panelMaxWidth ?? 515 }}>
              <PanelStack active={active} dir={dir} desktop accent={p.accents[active]} renderPanel={p.renderPanel} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Tabbed(p: Props) {
  const n = p.labels.length;
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState(1);
  const go = (i: number) => {
    const next = Math.min(n - 1, Math.max(0, i));
    if (next === active) return;
    setDir(next > active ? 1 : -1);
    setActive(next);
  };
  return (
    <div className="page-container py-20">
      <div className="flex flex-col gap-6">
        <SectionEyebrow mark={false}>{p.eyebrow}</SectionEyebrow>
        <NameList id={p.id} labels={p.labels} accents={p.accents} active={active} onSelect={go} lg={false} />
      </div>
      <motion.div
        className="mt-8 touch-pan-y"
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.18}
        onDragEnd={(_, info) => {
          if (info.offset.x < -60 || info.velocity.x < -400) go(active + 1);
          else if (info.offset.x > 60 || info.velocity.x > 400) go(active - 1);
        }}
      >
        <PanelStack active={active} dir={dir} desktop={false} accent={p.accents[active]} renderPanel={p.renderPanel} />
      </motion.div>
      <SliderDots labels={p.labels} active={active} onSelect={go} ariaLabel={`Choose: ${p.eyebrow}`} className="mx-auto mt-6" />
    </div>
  );
}

export default function ScrollTabs(props: Props) {
  const desktop = useIsDesktop();
  return (
    <section className={`${GeistSans.className} relative ${props.className ?? "bg-[#071e14]"}`} aria-labelledby={`${props.id}-title`}>
      <h2 id={`${props.id}-title`} className="sr-only">
        {props.title}
      </h2>
      {desktop ? <Pinned {...props} /> : <Tabbed {...props} />}
    </section>
  );
}
