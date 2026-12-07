"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";
import { GeistSans } from "geist/font/sans";
import Letter3DButton from "../ui/Letter3DButton";
import { DotWaveField, FeatureScene } from "../effects/lazy";
import type { FeatureSceneName } from "../effects/FeatureScene";
import { GEIST_HEADING } from "../page/PagePrimitives";
import { EASE, RevealHeading, SectionEyebrow, VIEWPORT, fadeUp } from "../ui/SectionHeading";

// Two-card section from the Figma "join container" / "Ecosystem" frames, shared by the Beta
// "Participate" section and the homepage "Dexponent Ecosystem": centred header over the
// dot-wave field (faded into the neighbouring sections), then two centred cards side by side
// (stacked below lg): a bright green card with dark copy and a dark CTA, and a deep green card
// with white copy and a white CTA. No borders; hovering washes the card slightly lighter.
// A card's visual is either a centred graphic (`visual`) or a live FeatureScene filling the
// card (`scene`), blended into the card colour: screen on the deep green (its dark field drops
// out, the graphic glows), inverted + multiply on the bright green (the field becomes the card
// colour, the graphic turns to dark green ink).
// Sizes: "lg" is the comp (560 × 641 cards), "md" is 20% smaller, "wide" is lg's width at the
// content's own height. Type sizes are the site's
// tile sizes (eyebrow 14, title 30/40, body 16), not the comp's.

type Frame = [number, number, number];
export type DualCard = {
  tone: "light" | "dark" | "mint";
  tag: string;
  title: string;
  body: string;
  cta: { text: string; href: string };
  visual?: React.ReactNode;
  scene?: { name: FeatureSceneName; frame: Frame };
};

const TONE = {
  light: {
    card: "bg-[#04ff64]",
    rgb: "4,255,100",
    wash: "bg-white/[0.12]",
    blend: "mix-blend-multiply [filter:invert(1)_hue-rotate(180deg)]",
    eyebrow: "text-[#0d0f0f]",
    title: "text-[#0d0f0f]",
    body: "text-[#0d0f0f]/80",
    button: { className: "bg-[#0d0f0f] !flex-none", textClassName: "text-white", icon: "/images/nudge/arrow-up-right-light.svg" },
  },
  // the logo's light green, dark copy
  mint: {
    card: "bg-[#42fba6]",
    rgb: "66,251,166",
    wash: "bg-white/[0.12]",
    blend: "mix-blend-multiply [filter:invert(1)_hue-rotate(180deg)]",
    eyebrow: "text-[#0d0f0f]",
    title: "text-[#0d0f0f]",
    body: "text-[#0d0f0f]/80",
    button: { className: "bg-[#0d0f0f] !flex-none", textClassName: "text-white", icon: "/images/nudge/arrow-up-right-light.svg" },
  },
  dark: {
    card: "bg-[#01563e]",
    rgb: "1,86,62",
    wash: "bg-white/[0.05]",
    blend: "mix-blend-screen",
    eyebrow: "text-white",
    title: "text-white",
    body: "text-white/80",
    button: { className: "bg-white !flex-none", textClassName: "text-[#0d0f0f] opacity-80", icon: "/images/nudge/arrow-up-right-dark.svg" },
  },
} as const;

const SIZE = {
  lg: { grid: "max-w-[1152px]", card: "min-h-[520px] sm:min-h-[641px] sm:px-12 sm:py-[58px]", header: "mb-10 lg:mb-[64px]" },
  md: { grid: "max-w-[928px]", card: "min-h-[440px] sm:min-h-[487px] sm:px-10 sm:py-12", header: "mb-8 lg:mb-[48px]" },
  // wide and short: full content width, height set by the content (no minimum)
  wide: { grid: "max-w-[1152px]", card: "sm:px-10 sm:py-12", header: "mb-8 lg:mb-[48px]" },
} as const;

const isExternal = (href: string) => /^https?:\/\//.test(href);

function CardScene({ name, frame, target, blend }: { name: FeatureSceneName; frame: Frame; target: React.RefObject<HTMLElement | null>; blend: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null; // the card colour alone
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/dual:scale-[1.03] ${blend}`}>
      <FeatureScene scene={name} frame={frame} pointerTarget={target} onFail={() => setFailed(true)} />
    </div>
  );
}

function Card({ card, i, size }: { card: DualCard; i: number; size: keyof typeof SIZE }) {
  const t = TONE[card.tone];
  const ref = useRef<HTMLElement>(null);
  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.8, ease: EASE, delay: 0.1 * i }}
      className={`group/dual relative isolate flex flex-col justify-between overflow-hidden rounded-[24px] [transform:translateZ(0)] [-webkit-mask-image:-webkit-radial-gradient(white,black)] px-6 py-[29px] ${SIZE[size].card} ${t.card}`}
    >
      {card.scene && (
        <>
          <CardScene name={card.scene.name} frame={card.scene.frame} target={ref} blend={t.blend} />
          {/* Card-coloured shades keep the copy readable over the scene */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[inherit]"
            style={{
              background: `linear-gradient(180deg, rgba(${t.rgb},0.9) 0%, rgba(${t.rgb},0) 30%, rgba(${t.rgb},0) 62%, rgba(${t.rgb},0.92) 100%)`,
            }}
          />
        </>
      )}
      <div aria-hidden className={`pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/dual:opacity-100 ${t.wash}`} />

      <div className="relative flex flex-col gap-3">
        <p className={`text-[14px] uppercase tracking-[0.04em] ${t.eyebrow}`}>{card.tag}</p>
        <h3 className={`${GEIST_HEADING} text-balance text-[30px] font-medium leading-[36px] sm:text-[44px] sm:leading-[50px] ${t.title}`}>{card.title}</h3>
      </div>

      {card.visual ? (
        <div className="relative my-6 flex justify-center sm:my-8">
          <div className="w-full max-w-[360px] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/dual:-translate-y-1 group-hover/dual:scale-[1.03]">
            {card.visual}
          </div>
        </div>
      ) : (
        <div className="min-h-[120px] flex-1" />
      )}

      <div className="relative flex flex-col items-start gap-[22px]">
        <p className={`max-w-[430px] text-pretty text-[16px] font-light leading-[26px] ${t.body}`}>{card.body}</p>
        <Letter3DButton
          href={card.cta.href}
          text={card.cta.text}
          external={isExternal(card.cta.href)}
          icon={t.button.icon}
          className={t.button.className}
          textClassName={t.button.textClassName}
          sizeClassName="h-[48px] px-[24px]"
          iconClassName="size-[24px]"
        />
      </div>
    </motion.article>
  );
}

export default function DualCardSection({
  id,
  eyebrow,
  heading,
  lead,
  cards,
  size = "lg",
  footnote,
  fadeFrom = "#0d0f0f",
  fadeTo = "#0d0f0f",
  pad = "section-y",
}: {
  id: string; // heading id
  eyebrow: string;
  heading: string;
  lead?: string;
  cards: readonly [DualCard, DualCard];
  size?: keyof typeof SIZE;
  footnote?: string;
  fadeFrom?: string; // colour of the section above
  fadeTo?: string; // colour of the section below
  pad?: string; // vertical padding classes (default: the site-wide section rhythm)
}) {
  return (
    <section className={`${GeistSans.className} relative overflow-hidden bg-[#04140d] ${pad}`} aria-labelledby={id}>
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <DotWaveField />
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: `linear-gradient(180deg, ${fadeFrom} 0%, ${fadeFrom}8c 20%, ${fadeFrom}00 42%, ${fadeTo}00 80%, ${fadeTo} 100%)` }}
      />

      <div className="page-container relative">
        <div className={`mx-auto flex max-w-[1000px] flex-col items-center gap-[12px] text-center ${SIZE[size].header}`}>
          <SectionEyebrow mark={false}>{eyebrow}</SectionEyebrow>
          <RevealHeading id={id} lines={[heading]} />
          {lead && (
            <motion.p {...fadeUp(0.3)} className="text-balance text-[16px] font-light leading-[26px] text-white sm:text-[18px]">
              {lead}
            </motion.p>
          )}
        </div>

        <div className={`mx-auto grid grid-cols-1 gap-8 lg:grid-cols-2 ${SIZE[size].grid}`}>
          {cards.map((card, i) => (
            <Card key={card.title} card={card} i={i} size={size} />
          ))}
        </div>

        {footnote && (
          <motion.p {...fadeUp(0.3)} className="mx-auto mt-8 text-center text-[14px] leading-[22px] text-white/60">
            {footnote}
          </motion.p>
        )}
      </div>
    </section>
  );
}
