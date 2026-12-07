"use client";

import React from "react";
import { HOW_IT_WORKS, LP_PAGE } from "../../lib/content";
import { ChainLightField } from "../../components/effects/lazy";
import { PageHero, Section } from "../../components/page/PagePrimitives";
import { SectionHeader } from "../../components/ui/SectionHeading";
import Letter3DButton from "../../components/ui/Letter3DButton";
import MarketAdaptCard from "../../components/sections/MarketAdaptCard";
import SplitCopy from "../../components/ui/SplitCopy";
import { Icon } from "../../components/ui/PillarGrid";
import FrostedCardSection from "../../components/sections/FrostedCardSection";
import { LpPathCard } from "../../components/sections/HowItWorksSection";
import NudgeBanner from "../../components/sections/NudgeBanner";
import EcosystemSection from "../../components/sections/EcosystemSection";
import CapabilitiesBento from "../../components/sections/CapabilitiesBento";

// Liquidity Providers page: the LP side of the homepage pitch. Hero with one CTA (Explore
// DTFs), "Put your capital to work" (centred SplitCopy), the three benefits as frosted cards, the Capabilities
// stack (moved here from the homepage: discover, deposit, launch, portfolio), the live DTF list
// (server-rendered, passed in as `strategies`), "What happens when
// you subscribe?" (copy left, an animated market/rebalance card right), How it works (title left,
// the LP pitch and Explore DTFs right, then the LP path card), the Ecosystem (managers and LPs,
// moved here from the homepage) and a closing banner with LP copy.

export default function LiquidityProvidersContent({ strategies }: { strategies: React.ReactNode }) {
  const { hero, capital, subscribe, opportunity, steps, banner } = LP_PAGE;
  const lpPath = HOW_IT_WORKS.lps;

  return (
    <>
      <PageHero
        backdrop={<ChainLightField variant="liquidity" />}
        eyebrow={hero.eyebrow}
        titleLines={[...hero.titleLines]}
        lead={hero.lead}
        ctas={{ primary: hero.cta }}
      />

      {/* Put your capital to work */}
      <Section>
        <SplitCopy heading={capital.heading} subheading={capital.subheading} body={capital.body} />
      </Section>

      {/* Their strategy. Your opportunity.: centred, frosted cards over the node-network pattern */}
      <FrostedCardSection
        id="opportunity-heading"
        heading={opportunity.heading}
        pattern="/images/lp/node-network.webp"
        columns={3}
        cards={opportunity.pillars.map((p) => ({ mark: <Icon name={p.icon} className="size-14 text-[#7dffae]" />, title: p.title, body: p.body }))}
      />

      {/* Capabilities: the four product features as sticky stacked cards (from the homepage) */}
      <CapabilitiesBento />

      {/* Live DTFs ("Automated Alpha Strategies"), moved here from the homepage */}
      {strategies}

      {/* What happens when you subscribe */}
      <Section>
        <SplitCopy eyebrow={subscribe.eyebrow} heading={subscribe.heading} body={subscribe.body} tagline={subscribe.tagline} visual={<MarketAdaptCard />} />
      </Section>

      {/* LP steps: title left, the LP pitch + Explore DTFs right, then the How it works LP card
          (scene and steps only) */}
      <Section>
        <SectionHeader
          mark={false}
          eyebrow={steps.eyebrow}
          headingLines={[steps.heading]}
          aside={lpPath.body}
          cta={
            <Letter3DButton
              href={lpPath.cta.href}
              text={lpPath.cta.text}
              icon="/images/hero/arrow-up-right-ink.svg"
              className="bg-[#3dc486]"
              textClassName="text-[#0d0f0f]"
              sizeClassName="h-[48px] px-[24px] sm:w-[212px]"
              iconClassName="size-[24px]"
            />
          }
        />
        <LpPathCard />
      </Section>

      {/* Two ways to earn: managers and LPs (moved here from the homepage) */}
      <EcosystemSection />

      <NudgeBanner content={banner} />
    </>
  );
}
