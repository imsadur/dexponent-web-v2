"use client";

import React from "react";
import { PROTOCOL } from "../../lib/content";
import * as LINKS from "../../lib/links";
import { ChainLightField } from "../../components/effects/lazy";
import { SectionHeader } from "../../components/ui/SectionHeading";
import { PageHero, Section } from "../../components/page/PagePrimitives";
import ValueCards from "./ValueCards";
import HowDtfsWork from "./HowDtfsWork";
import RolesShowcase from "./RolesShowcase";
import TrustSection from "./TrustSection";
import CommunitySupport from "../../components/sections/CommunitySupport";

// Protocol page, in the language of the DTF and Beta guides: left-aligned hero over its own
// animated backdrop (ChainLightField, network variant), the value props as alternating feature rows, the
// stacking "How DTFs work" cards, the trust pillars as frosted cards, "Who's involved" on the DTF types
// mechanics (ScrollTabs), and Community & support in place of the nudge banner. No dividers.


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

      {/* Value that flows on-chain: one-line title, four alternating feature rows */}
      <Section>
        <div className="mx-auto max-w-[1152px]">
          <SectionHeader mark={false} eyebrow={PROTOCOL.hero.lede} headingLines={["What a DTF gives you."]} />
        </div>
        <ValueCards />
      </Section>

      {/* How DTFs work: sticky title, frosted step cards scrolling over the pinned hex-circuit backdrop */}
      <HowDtfsWork />

      {/* Trust: centred title, frosted cards over the dark halftone pattern */}
      <TrustSection />

      {/* Who's involved: DTF types mechanics */}
      <RolesShowcase />

      {/* Community & support (replaces the nudge banner) */}
      <Section>
        <CommunitySupport />
      </Section>
    </>
  );
}
