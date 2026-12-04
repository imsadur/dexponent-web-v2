"use client";

import React from "react";
import { motion } from "framer-motion";
import { PROTOCOL } from "../../lib/content";
import * as LINKS from "../../lib/links";
import { ChainLightField } from "../../components/effects/lazy";
import { SectionHeader } from "../../components/ui/SectionHeading";
import { Card, EASE, GEIST_HEADING, IconTile, PageHero, Section } from "../../components/page/PagePrimitives";
import ValueCards from "./ValueCards";
import HowDtfsWork from "./HowDtfsWork";
import RolesShowcase from "./RolesShowcase";
import CommunitySupport from "../../components/sections/CommunitySupport";

// Protocol page, in the language of the DTF and Beta guides: left-aligned hero over its own
// animated backdrop (ChainLightField, network variant), the value props as four big cards with graphics, a
// scroll-lit "How DTFs work" timeline, the trust pillars, "Who's involved" on the DTF types
// mechanics (ScrollTabs), and Community & support in place of the nudge banner. No dividers.

const TRUST_ICONS = [
  <svg key="lock" viewBox="0 0 24 24" className="h-5 w-5" fill="none">
    <rect x="5" y="10.5" width="14" height="9.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" stroke="currentColor" strokeWidth="1.5" />
  </svg>,
  <svg key="eye" viewBox="0 0 24 24" className="h-5 w-5" fill="none">
    <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.5" />
  </svg>,
  <svg key="scale" viewBox="0 0 24 24" className="h-5 w-5" fill="none">
    <path d="M12 3v18M7 8h10M4 8l3-4 3 4-3 5-3-5Zm13 0l3-4 3 4-3 5-3-5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>,
  <svg key="link" viewBox="0 0 24 24" className="h-5 w-5" fill="none">
    <path d="M9 15l6-6M8 13l-2 2a3.5 3.5 0 0 0 5 5l2-2M16 11l2-2a3.5 3.5 0 0 0-5-5l-2 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>,
];

const rise = (i: number) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.85, ease: EASE, delay: 0.08 * i },
});

export default function ProtocolContent() {
  return (
    <>
      <PageHero
        backdrop={<ChainLightField variant="network" />}
        eyebrow={PROTOCOL.hero.eyebrow}
        titleLines={["Tokenized assets,", "managed by DTFs."]}
        lead={PROTOCOL.hero.subheading}
        ctas={{
          primary: { text: "Explore DTFs", href: LINKS.APP.explore },
          secondary: { text: "Launch DTF", href: LINKS.APP.dashboard },
        }}
      />

      {/* Value that flows on-chain: one-line title, four big cards with graphics */}
      <Section>
        <SectionHeader mark={false} eyebrow={PROTOCOL.hero.lede} headingLines={["What a DTF gives you."]} />
        <ValueCards />
      </Section>

      {/* How DTFs work: sticky title, scroll-lit steps */}
      <Section className="!bg-[#071e14]">
        <HowDtfsWork />
      </Section>

      {/* Trust */}
      <Section>
        <SectionHeader mark={false} eyebrow={PROTOCOL.trust.eyebrow} headingLines={["Rules you can", "verify onchain."]} />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:gap-8">
          {PROTOCOL.trust.pillars.map((item, i) => (
            <motion.div key={item.title} {...rise(i)} className="group h-full">
              <Card className="flex gap-5">
                <IconTile>{TRUST_ICONS[i]}</IconTile>
                <div className="flex flex-col gap-2">
                  <h3 className={`${GEIST_HEADING} text-[22px] font-semibold leading-[28px] text-white lg:text-[24px] lg:leading-[30px]`}>{item.title}</h3>
                  <p className="text-[16px] font-light leading-[26px] text-white/80">{item.body}</p>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* Who's involved: DTF types mechanics */}
      <RolesShowcase />

      {/* Community & support (replaces the nudge banner) */}
      <Section>
        <CommunitySupport />
      </Section>
    </>
  );
}
