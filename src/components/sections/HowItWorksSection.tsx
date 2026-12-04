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
import StepTimeline, { HorizontalStepTimeline } from "../ui/StepTimeline";
import StackedCards from "../ui/StackedCards";

// Two path cards (managers: 5 steps, LPs: 4 steps) as a sticky stack (StackedCards, same as
// Capabilities): the investor card slides up over the manager card while scrolling. Each card: title + CTA on top, then
// two columns, the animated scene (HowItWorksStage, one scene per step) on the left and the
// steps on the right. On phones the steps sit under the scene in a sideways row so the card
// still fits on one screen. When a scene finishes the card moves to the next step. Hovering,
// focusing or tapping a step jumps the scene to it and holds there; leaving resumes. Without
// WebGL the steps advance on a timer over a plain panel.

type Path = typeof HOW_IT_WORKS.managers | typeof HOW_IT_WORKS.lps;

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
    className="relative aspect-[4/3] w-full overflow-hidden [container-type:size] sm:aspect-[16/9] lg:aspect-auto lg:h-full lg:min-h-[400px] lg:rounded-[12px]"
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
  primary,
  showDetails = true,
  bare = false,
}: {
  path: Path;
  kind: StageKind;
  primary: boolean;
  showDetails?: boolean; // false on the page the details link points to
  bare?: boolean; // no title row (eyebrow, heading, body, CTA): the page header carries them
}) => {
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

  const button = primary ? (
    <Letter3DButton
      href={path.cta.href}
      text={path.cta.text}
      icon="/images/hero/arrow-up-right-ink.svg"
      className="bg-[#3dc486]"
      textClassName="text-[#0d0f0f]"
      sizeClassName="h-[48px] px-[24px] sm:w-[212px]"
      iconClassName="size-[24px]"
    />
  ) : (
    <Letter3DButton
      href={path.cta.href}
      text={path.cta.text}
      icon="/images/nudge/arrow-right-dark.svg"
      className="bg-white"
      textClassName="text-[#0d0f0f] opacity-80"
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
  };

  return (
    <article
      ref={ref}
      className={`group/path flex flex-col gap-6 overflow-hidden rounded-[16px] border border-white/[0.06] bg-[#161719] pb-6 shadow-[0_-8px_30px_rgba(0,0,0,0.5)] sm:pb-8 lg:gap-7 lg:px-8 ${bare ? "pt-5 sm:pt-8" : ""}`}
    >
      {/* Title row: who this path is for, with its CTA on the right (below on phones). */}
      {!bare && (
        <div className="flex flex-col gap-4 px-5 pt-6 sm:px-8 sm:pt-8 lg:flex-row lg:items-end lg:justify-between lg:px-0">
          <div className="flex max-w-[720px] flex-col gap-2">
            <span className="text-[14px] uppercase leading-[20px] tracking-[0.04em] text-[#3dc486]">{path.eyebrow}</span>
            <h3 className="text-[24px] font-semibold leading-[30px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal] lg:text-[28px] lg:leading-[34px]">
              {path.heading}
            </h3>
            <p className="text-pretty text-[15px] font-light leading-[24px] text-white/75 sm:text-[17px] sm:leading-[27px]">{path.body}</p>
            {details && (
              <Link
                href={details.href}
                className="group/details mt-1 inline-flex w-fit items-center gap-1.5 rounded-sm text-[15px] font-medium leading-[24px] text-[#3dc486] transition-colors hover:text-[#5fd8a0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3dc486] sm:text-[16px]"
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
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:gap-6 lg:flex-row-reverse">
            <div className="flex">{button}</div>
            <p className="text-[13px] uppercase leading-[18px] tracking-[0.06em] text-white/55">{path.footnote.join(" · ")}</p>
          </div>
        </div>
      )}

      {/* Scene left, steps right (desktop); scene then a sideways row of steps (phones). */}
      <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[1.25fr_1fr] lg:items-stretch lg:gap-10">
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

// The two path cards on their own, as a sticky stack.
export function HowItWorksCards() {
  return (
    <StackedCards>
      <PathCard path={HOW_IT_WORKS.managers} kind="managers" primary />
      <PathCard path={HOW_IT_WORKS.lps} kind="lps" primary={false} />
    </StackedCards>
  );
}

// The LP path card alone (Liquidity Providers page): just the scene and steps; the page's
// section header carries the copy and the CTA.
export function LpPathCard() {
  return <PathCard path={HOW_IT_WORKS.lps} kind="lps" primary showDetails={false} bare />;
}

export default function HowItWorksSection() {
  return (
    <section id="how-it-works" aria-labelledby="how-it-works-heading" className={`${GeistSans.className} relative bg-[#0d0f0f] py-20 lg:py-[120px]`}>
      <div className="page-container">
        <SectionHeader mark={false} id="how-it-works-heading" eyebrow={HOW_IT_WORKS.eyebrow} headingLines={HOW_IT_WORKS.headingLines} />

        <HowItWorksCards />
      </div>
    </section>
  );
}
