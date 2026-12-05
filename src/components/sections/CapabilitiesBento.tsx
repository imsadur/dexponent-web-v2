"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { GeistSans } from "geist/font/sans";
import { CAPABILITIES, CAPABILITIES_BENTO } from "../../lib/content";
import StackedCards from "../ui/StackedCards";
import { FeatureScene } from "../effects/lazy";
import type { FeatureSceneName } from "../effects/FeatureScene";
import { EASE, fadeUp, RevealHeading, SectionEyebrow } from "../ui/SectionHeading";
import { GEIST_HEADING } from "../page/PagePrimitives";

// Capabilities (Liquidity Providers page). Header (eyebrow, heading, aside), then three
// capabilities (Discover → Deposit → Portfolio; the manager "Launch" card is left out on this
// LP page) as a sticky stack of cards: each next card slides up
// over the previous one while scrolling (StackedCards). Cards are 70% of the container wide and
// centred on desktop, full width on phones. The section title is centred above them. Copy on the left, the WebGL scene on the right (copy
// on top, scene below on phones), every scene at the same zoom so the graphics match in size.

const F = CAPABILITIES.features;
const byScene = (s: FeatureSceneName) => F.find((f) => f.scene === s)!;
type Frame = [number, number, number];

const TILE = "group/tile relative overflow-hidden rounded-[16px] transition-colors duration-500";
const rise = (i: number) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.8, ease: EASE, delay: 0.08 * i },
});

// Scene filling its parent; without WebGL a green radial stands in.
// `className` lets a coloured card blend the scene in (e.g. mix-blend-screen drops its dark field).
function Scene({ scene, frame, target, className = "" }: { scene: FeatureSceneName; frame: Frame; target: React.RefObject<HTMLElement | null>; className?: string }) {
  const [noGL, setNoGL] = useState(false);
  return (
    <div className={`absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/tile:scale-[1.03] ${className}`}>
      {noGL ? (
        <div className="absolute inset-0" style={{ background: "radial-gradient(70% 60% at 50% 50%, rgba(61,196,134,0.32), #04100b 75%)" }} />
      ) : (
        <FeatureScene scene={scene} frame={frame} pointerTarget={target} onFail={() => setNoGL(true)} />
      )}
    </div>
  );
}

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[14px] uppercase tracking-[0.04em] text-[#3dc486]">{children}</p>
);
const Title = ({ children, compact }: { children: React.ReactNode; compact?: boolean }) => (
  <h3
    className={`${GEIST_HEADING} max-w-[440px] font-medium text-white ${
      compact ? "text-[28px] leading-[34px] xl:text-[30px] xl:leading-[36px]" : "text-[30px] leading-[36px] sm:text-[40px] sm:leading-[46px]"
    }`}
  >
    {children}
  </h3>
);
const Caption = ({ children }: { children: React.ReactNode }) => (
  <p className="max-w-[400px] text-[16px] font-light leading-[26px] text-white/75">{children}</p>
);
const Ring = () => (
  <div className="pointer-events-none absolute inset-0 rounded-[16px] ring-1 ring-inset ring-[rgba(120,255,195,0.12)] transition-colors duration-300 group-hover/tile:ring-[rgba(120,255,195,0.32)]" />
);

// Graphic card with copy: the scene is the card background; eyebrow + title on top, caption
// (and CTA) at the bottom. Soft shades at top and bottom keep the copy readable.
export function SceneTextTile({
  scene,
  frame,
  eyebrow,
  title,
  caption,
  cta,
  i,
  compact = false,
}: {
  scene: FeatureSceneName;
  frame: Frame;
  eyebrow: string;
  title: string;
  caption: string;
  cta?: React.ReactNode;
  i: number;
  compact?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <motion.div
      ref={ref}
      {...rise(i)}
      className={`${TILE} flex flex-col justify-between gap-8 bg-[#04100b] p-6 sm:p-8 ${compact ? "min-h-[560px] xl:min-h-[640px] xl:p-7" : "min-h-[560px] lg:min-h-0"}`}
    >
      <Scene scene={scene} frame={frame} target={ref} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "linear-gradient(180deg, rgba(4,16,11,0.85) 0%, rgba(4,16,11,0) 34%, rgba(4,16,11,0) 64%, rgba(4,16,11,0.9) 100%)" }}
      />
      <Ring />
      <div className="relative flex flex-col gap-5">
        <Eyebrow>{eyebrow}</Eyebrow>
        <Title compact={compact}>{title}</Title>
      </div>
      <div className="relative flex flex-col items-start gap-5">
        <Caption>{caption}</Caption>
        {cta}
      </div>
    </motion.div>
  );
}

// Text-only card.
export function TextTile({ eyebrow, title, caption, cta, i }: { eyebrow: string; title: string; caption: string; cta?: React.ReactNode; i: number }) {
  return (
    <motion.div {...rise(i)} className={`${TILE} flex flex-col justify-between gap-10 bg-[#161719] p-6 hover:bg-[#1a1c1e] sm:p-8`}>
      <div className="flex flex-col gap-5">
        <Eyebrow>{eyebrow}</Eyebrow>
        <Title>{title}</Title>
      </div>
      <div className="flex flex-col items-start gap-5">
        <Caption>{caption}</Caption>
        {cta}
      </div>
    </motion.div>
  );
}

export const btn = { sizeClassName: "h-[48px] px-[24px]", iconClassName: "size-[24px]" };

// Stack card: copy on the left, the scene on the right (stacked on phones). Deep green card, the
// same surface as the homepage Ecosystem "Earn Through Strategies" card; the scene is screened
// onto it so its dark field drops out and only the glowing graphic remains.
function StackCard({ scene, frame, eyebrow, title, caption }: { scene: FeatureSceneName; frame: Frame; eyebrow: string; title: string; caption: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={ref}
      className={`${TILE} isolate grid grid-cols-1 bg-[#01563e] shadow-[0_-12px_40px_rgba(0,0,0,0.45)] md:grid-cols-[1fr_1.15fr]`}
    >
      <div className="relative z-[1] flex flex-col justify-center gap-4 p-6 sm:p-8 lg:gap-5 lg:p-10">
        <p className="text-[15px] uppercase tracking-[0.06em] text-[#7dffae] sm:text-[16px]">{eyebrow}</p>
        <h3 className={`${GEIST_HEADING} max-w-[460px] text-[32px] font-medium leading-[38px] text-white sm:text-[38px] sm:leading-[44px] xl:text-[44px] xl:leading-[50px]`}>
          {title}
        </h3>
        <p className="max-w-[440px] text-[16px] font-light leading-[26px] text-white/80 sm:text-[18px] sm:leading-[28px]">{caption}</p>
      </div>
      <div className="relative h-[255px] sm:h-[289px] md:h-[340px] xl:h-[374px]">
        <Scene scene={scene} frame={frame} target={ref} className="mix-blend-screen" />
        {/* Melts the scene's left edge into the copy panel. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,#01563e_0%,rgba(1,86,62,0)_22%)] md:block" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,#01563e_0%,rgba(1,86,62,0)_18%)] md:hidden" />
      </div>
    </div>
  );
}

export default function CapabilitiesBento() {
  const portfolio = byScene("portfolio"), deposit = byScene("deposit"), discover = byScene("discover");
  const B = CAPABILITIES_BENTO;
  // Same zoom everywhere so the four graphics match in size.
  const cards = [
    { scene: "discover" as const, frame: [0, 0, 0.9] as Frame, eyebrow: B.discover.eyebrow, f: discover },
    { scene: "deposit" as const, frame: [-0.04, 0, 0.9] as Frame, eyebrow: B.deposit.eyebrow, f: deposit },
    { scene: "portfolio" as const, frame: [0, 0, 0.9] as Frame, eyebrow: B.portfolio.eyebrow, f: portfolio },
  ];

  return (
    <section aria-labelledby="capabilities-heading" className={`${GeistSans.className} relative bg-[#0d0f0f] section-y`}>
      {/* Header */}
      {/* Header, centred: eyebrow, heading, then the aside as a lead. */}
      <div className="page-container relative mb-10 lg:mb-[64px]">
        <div className="mx-auto flex max-w-[760px] flex-col items-center gap-[12px] text-center">
          <SectionEyebrow mark={false}>{CAPABILITIES.eyebrow}</SectionEyebrow>
          <RevealHeading id="capabilities-heading" lines={CAPABILITIES.headingLines} />
          <motion.p {...fadeUp(0.4)} className="mt-3 max-w-[560px] text-[16px] font-light leading-[26px] text-white/80 sm:text-[18px] sm:leading-[28px]">
            {CAPABILITIES.aside}
          </motion.p>
        </div>
      </div>

      <div className="page-container">
        <StackedCards className="mx-auto w-full lg:w-[70%]">
          {cards.map((c) => (
            <StackCard key={c.scene} scene={c.scene} frame={c.frame} eyebrow={c.eyebrow} title={c.f.title} caption={c.f.body} />
          ))}
        </StackedCards>
      </div>
    </section>
  );
}
