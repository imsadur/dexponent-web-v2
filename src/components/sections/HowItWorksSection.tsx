"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useInView, useReducedMotion } from "framer-motion";
import { GeistSans } from "geist/font/sans";
import { HOW_IT_WORKS } from "../../lib/content";
import Letter3DButton from "../ui/Letter3DButton";
import { HowItWorksStage } from "../effects/lazy";
import { STEP_DURATION, type StageKind } from "../effects/sceneConfig";
import { SectionHeader } from "../ui/SectionHeading";
import StepTimeline, { HorizontalStepTimeline, type TimelineTone } from "../ui/StepTimeline";
import StackedCards from "../ui/StackedCards";

// Two path cards (managers and LPs: 5 steps each) as a sticky stack (StackedCards, same as
// Capabilities): the investor card slides up over the manager card while scrolling. Each card: title + CTA on top, then
// two columns, the animated scene (HowItWorksStage, one scene per step) on the left and the
// steps on the right. On phones the steps sit under the scene in a sideways row so the card
// still fits on one screen. When a scene finishes the card moves to the next step. Hovering,
// focusing or tapping a step jumps the scene to it and holds there; leaving resumes. Without
// WebGL the steps advance on a timer over a plain panel.

type Path = typeof HOW_IT_WORKS.managers | typeof HOW_IT_WORKS.lps;

// Card surfaces: dark = forest green (#0A2017, the colour the "Why trade only for yourself?"
// Trade / Grow / Earn cards render at) for the homepage and LP path cards; default = the
// neutral panel.
const CARD_TONE: Record<TimelineTone, { card: string; eyebrow: string; heading: string; body: string; link: string; foot: string; button: { icon: string; className: string; textClassName: string } }> = {
  default: {
    card: "bg-[#161719] shadow-[0_-8px_30px_rgba(0,0,0,0.5)]",
    eyebrow: "text-[#3dc486]",
    heading: "text-white",
    body: "text-white/75",
    link: "text-[#3dc486] hover:text-[#5fd8a0] focus-visible:outline-[#3dc486]",
    foot: "text-white/55",
    button: { icon: "/images/hero/arrow-up-right-ink.svg", className: "bg-[#3dc486]", textClassName: "text-[#0d0f0f]" },
  },
  dark: {
    card: "bg-[#0a2017] shadow-[0_-8px_30px_rgba(0,0,0,0.5)]",
    eyebrow: "text-[#7dffae]",
    heading: "text-white",
    body: "text-white/80",
    link: "text-[#7dffae] hover:text-white focus-visible:outline-[#7dffae]",
    foot: "text-white/60",
    button: { icon: "/images/nudge/arrow-right-dark.svg", className: "bg-white", textClassName: "text-[#0d0f0f] opacity-80" },
  },
};

const Visual = ({
  kind,
  step,
  play,
  hold,
  onStepEnd,
  noGL,
  onFail,
}: {
  kind: StageKind;
  step: number;
  play: boolean;
  hold: boolean;
  onStepEnd: () => void;
  noGL: boolean;
  onFail: () => void;
}) => (
  <div
    className="relative aspect-[4/3] w-full overflow-hidden [container-type:size] sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[400px] lg:rounded-[var(--radius-graphic)]"
    // Stage green kept a step lighter than the #0D0F0F section so the edge-to-edge thumbnail
    // reads as its own panel instead of melting into the page.
    style={{
      background: "radial-gradient(ellipse 65% 80% at 50% 50%, #11402c 0%, #0b2e20 55%, #082419 100%)",
    }}
  >
    {/* Grid, sized to 1/12 of the stage height, faded out towards the edges. */}
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_80%_at_50%_50%,#000_10%,transparent_72%)] [-webkit-mask-image:radial-gradient(ellipse_70%_80%_at_50%_50%,#000_10%,transparent_72%)]"
      style={{
        backgroundImage:
          "linear-gradient(rgba(61,196,134,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(61,196,134,0.10) 1px, transparent 1px)",
        backgroundSize: "calc(100cqh / 12) calc(100cqh / 12)",
        backgroundPosition: "calc(50% - 0.5px) calc(50% - 0.5px)",
      }}
    />
    {!noGL && <HowItWorksStage kind={kind} step={step} play={play} hold={hold} onStepEnd={onStepEnd} onFail={onFail} />}
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[2] bg-[radial-gradient(ellipse_at_50%_50%,transparent_55%,rgba(6,30,20,0.4)_100%)]"
    />
  </div>
);

const PathCard = ({
  path,
  kind,
  showDetails = true,
  bare = false,
  tone = "default",
}: {
  path: Path;
  kind: StageKind;
  showDetails?: boolean; // false on the page the details link points to
  bare?: boolean; // no title row (eyebrow, heading, body, CTA): the page header carries them
  tone?: TimelineTone;
}) => {
  const t = CARD_TONE[tone];
  const details = showDetails && "details" in path ? path.details : null;
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-120px" });
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [hold, setHold] = useState(false);
  const [noGL, setNoGL] = useState(false);
  const n = path.steps.length;
  const next = useCallback(() => setActive((a) => (a + 1) % n), [n]);

  // Without WebGL nothing reports a scene ending, so advance on a timer instead.
  useEffect(() => {
    if (!noGL || !inView || hold || reduceMotion) return;
    const id = window.setInterval(next, STEP_DURATION * 1000);
    return () => window.clearInterval(id);
  }, [noGL, inView, hold, reduceMotion, next]);

  const button = (
    <Letter3DButton
      href={path.cta.href}
      text={path.cta.text}
      icon={t.button.icon}
      className={t.button.className}
      textClassName={t.button.textClassName}
      sizeClassName="h-[48px] px-[24px] sm:w-[212px]"
      iconClassName="size-[24px]"
    />
  );

  const timeline = {
    steps: path.steps,
    play: inView,
    active,
    onSelect: (i: number) => {
      setHold(true);
      setActive(i);
    },
    onRelease: () => setHold(false),
    tone,
  };

  return (
    <article
      ref={ref}
      data-path-card
      className={`group/path flex flex-col gap-6 overflow-hidden rounded-[16px] pb-[44px] sm:pb-[57px] ${t.card} lg:gap-7 lg:px-8 ${bare ? "pt-9 sm:pt-[57px]" : ""}`}
    >
      {/* Title row: who this path is for, with its CTA on the right (below on phones). */}
      {!bare && (
        <div className="flex flex-col gap-4 px-5 pt-[44px] sm:px-8 sm:pt-[57px] lg:flex-row lg:items-start lg:justify-between lg:px-0">
          <div className="flex max-w-[720px] flex-col gap-2">
            <span className={`text-[14px] font-medium uppercase leading-[20px] tracking-[0.04em] ${t.eyebrow}`}>{path.eyebrow}</span>
            <h3 className={`text-[24px] font-semibold leading-[30px] tracking-normal ${t.heading} [font-family:inherit] [font-variation-settings:normal] lg:text-[28px] lg:leading-[34px]`}>
              {path.heading}
            </h3>
            <p className={`text-pretty text-[15px] font-light leading-[24px] ${t.body} sm:text-[16px] sm:leading-[26px]`}>{path.body}</p>
            {details && (
              <Link
                href={details.href}
                className={`group/details mt-1 inline-flex w-fit items-center gap-1.5 rounded-sm text-[15px] font-medium leading-[24px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 sm:text-[16px] ${t.link}`}
              >
                {details.text}
                <svg
                  viewBox="0 0 256 256"
                  aria-hidden
                  className="size-4 transition-transform duration-300 group-hover/details:translate-x-0.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={20}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="40" y1="128" x2="216" y2="128" />
                  <polyline points="144 56 216 128 144 200" />
                </svg>
              </Link>
            )}
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:items-start lg:items-end">
            <div className="flex">{button}</div>
            <p className={`text-[13px] uppercase leading-[18px] tracking-[0.06em] ${t.foot}`}>{path.footnote.join(" · ")}</p>
          </div>
        </div>
      )}

      {/* Scene left, steps right (desktop); scene then a sideways row of steps (phones). */}
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[1.1fr_1fr] lg:items-stretch lg:gap-10">
        <Visual kind={kind} step={active} play={inView} hold={hold || !!reduceMotion} onStepEnd={next} noGL={noGL} onFail={() => setNoGL(true)} />
        <div className="px-5 sm:px-8 lg:hidden">
          <HorizontalStepTimeline {...timeline} />
        </div>
        <div className="hidden lg:block">
          <StepTimeline {...timeline} compact />
        </div>
      </div>
    </article>
  );
};

// The two path cards on their own, as a sticky stack. `top`: where the cards stick (px), when a
// pinned header sits above them.
export function HowItWorksCards({ top }: { top?: number }) {
  return (
    // maxLift: a card too tall for the screen may tuck up to 56px of its 57px top padding under
    // the pinned header, so its bottom stays visible.
    <StackedCards top={top} maxLift={56}>
      <PathCard path={HOW_IT_WORKS.managers} kind="managers" tone="dark" />
      <PathCard path={HOW_IT_WORKS.lps} kind="lps" tone="dark" />
    </StackedCards>
  );
}

// The LP path card alone (Liquidity Providers page): just the scene and steps, on the same deep
// green surface as the homepage LP card; the page's section header carries the copy and the CTA.
export function LpPathCard() {
  return <PathCard path={HOW_IT_WORKS.lps} kind="lps" tone="dark" showDetails={false} bare />;
}

// Desktop: the header is pinned (an opaque band from the top of the viewport, the floating nav
// above it) while the cards stack under it; the cards stick right below the band, measured live.
// The band carries the section's 160px top padding in flow, but once stuck it slides up so only
// STUCK_GAP of it stays above the eyebrow, leaving the cards as much of the screen as possible.
// It releases the moment the second card reaches its place (the band sticks inside a rail that
// ends just above that card), so from there the header and the last card scroll up together
// instead of the card sliding under the band. Phones: no stacking, nothing pinned.
const STUCK_GAP = 72; // keep in sync with lg:top-[calc(72px-var(--section-y))] below
const STACK_STEP = 14; // StackedCards: each card sticks this much lower than the one before
export default function HowItWorksSection() {
  const boxRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState<number>();
  // Desktop: rail = how far down the band may stay pinned (to just above the last card's stick
  // line); head = the band's in-flow height, kept by a spacer while the band sits in the rail.
  const [rail, setRail] = useState<{ h: number; head: number } | null>(null);
  useEffect(() => {
    const box = boxRef.current;
    const head = headRef.current;
    if (!box || !head) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => {
      if (!mq.matches) {
        setTop(undefined);
        setRail(null);
        return;
      }
      const h = head.offsetHeight;
      // Stuck, the band slides up by its top padding less STUCK_GAP; the cards stick right under
      // what stays visible of it.
      setTop(Math.round(h - (parseFloat(getComputedStyle(head).paddingTop) - STUCK_GAP)));
      // The last card never sticks, so its box is its in-flow position.
      const cards = box.querySelectorAll("[data-path-card]");
      const last = cards[cards.length - 1]?.parentElement;
      if (!last) return;
      setRail({ h: Math.round(last.getBoundingClientRect().top - box.getBoundingClientRect().top - STACK_STEP), head: h });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(box);
    ro.observe(head);
    mq.addEventListener("change", update);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", update);
    };
  }, []);

  return (
    <section id="how-it-works" aria-labelledby="how-it-works-heading" className={`${GeistSans.className} relative overflow-x-clip bg-[#0d0f0f] section-b`}>
      <div ref={boxRef} className="page-container relative">
        {/* Rail (desktop): spans the top of the section down to just above the last card, so the
            pinned band lets go as that card arrives. Click-through except for the band. */}
        <div className="pointer-events-none lg:absolute lg:inset-x-6 lg:top-0" style={rail ? { height: rail.h } : undefined}>
          {/* The band's background runs the full window width so the cards (and their shadow)
              slide fully under it. */}
          <div
            ref={headRef}
            className="pointer-events-auto section-t pb-[60px] lg:sticky lg:top-[calc(72px-var(--section-y))] lg:z-20 lg:isolate lg:pb-12 lg:before:absolute lg:before:inset-y-0 lg:before:left-1/2 lg:before:-z-10 lg:before:w-screen lg:before:-translate-x-1/2 lg:before:bg-[#0d0f0f] lg:before:content-['']"
          >
            <SectionHeader mark={false} id="how-it-works-heading" eyebrow={HOW_IT_WORKS.eyebrow} headingLines={HOW_IT_WORKS.headingLines} className="" />
          </div>
        </div>
        {rail && <div aria-hidden style={{ height: rail.head }} />}

        <HowItWorksCards top={top} />
      </div>
    </section>
  );
}
