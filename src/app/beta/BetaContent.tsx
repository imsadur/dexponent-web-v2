"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { BETA_PAGE, HERO } from "../../lib/content";
import { DotWaveField } from "../../components/effects/lazy";
import { DtfTypeScene } from "../../components/effects/lazy";
import { PageHero, Section } from "../../components/page/PagePrimitives";
import { EASE, fadeUp, RevealHeading, SectionEyebrow } from "../../components/ui/SectionHeading";
import DtfTypesShowcase from "./DtfTypesShowcase";
import ParticipateBanner from "./ParticipateBanner";
import RoadmapSection from "./RoadmapSection";

// Beta guide, in the DTF guide's language: left-aligned hero over its own animated backdrop
// (DotWaveField), the same DTF types showcase, a participate banner, the roadmap on the
// green band, and "Returns, fees and rewards" with a live returns scene. No dividers between
// sections.

function ReturnsVisual() {
  const [noGL, setNoGL] = useState(false);
  return (
    // Same surface as the LP page's MarketAdaptCard: deep green, 24px radius, faint grid, corner glow.
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[24px] bg-[#01563e]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 size-[360px] rounded-full bg-[#04ff64] opacity-[0.12] blur-[90px]" />
      {!noGL && <DtfTypeScene scene="returns" onFail={() => setNoGL(true)} />}
    </div>
  );
}

export default function BetaContent() {
  const [explore, launch] = BETA_PAGE.participation.ctas;
  const D = BETA_PAGE.disclosures;

  return (
    <>
      <PageHero
        backdrop={<DotWaveField />}
        badge={HERO.badge}
        titleLines={[BETA_PAGE.hero.heading]}
        lead={BETA_PAGE.hero.body}
        ctas={{ primary: explore, secondary: launch }}
      />

      {/* DTF types: the DTF guide showcase */}
      <DtfTypesShowcase />

      {/* Participate: banner with both paths */}
      <ParticipateBanner />

      {/* Roadmap: green band, animated asset icons */}
      <RoadmapSection />

      {/* Returns, fees and rewards: copy left, live returns scene right */}
      <Section>
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col">
            <div className="flex flex-col gap-1">
              <SectionEyebrow mark={false}>{D.eyebrow}</SectionEyebrow>
              <RevealHeading lines={[D.heading]} />
            </div>
            <ul className="mt-10 flex flex-col gap-7">
              {D.paragraphs.map((p, i) => (
                <motion.li key={i} {...fadeUp(0.1 + i * 0.08)}>
                  <div className="flex flex-col gap-1">
                    <h3 className="text-[18px] font-semibold leading-[26px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal]">
                      {D.titles[i]}
                    </h3>
                    <p className="text-[16px] font-light leading-[26px] text-white/75">{p}</p>
                  </div>
                </motion.li>
              ))}
            </ul>
            <motion.div {...fadeUp(0.4)} className="mt-10 flex flex-wrap gap-3">
              {D.links.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/link flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-[15px] text-white transition-colors duration-300 hover:border-[#3dc486]/60 hover:bg-[#3dc486]/10"
                >
                  {l.label}
                  <svg viewBox="0 0 16 16" className="size-[14px] transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" fill="none" aria-hidden>
                    <path d="M5 11l6-6M6 5h5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              ))}
            </motion.div>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.15 }}
          >
            <ReturnsVisual />
          </motion.div>
        </div>
      </Section>
    </>
  );
}
