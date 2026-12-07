"use client";

import React from "react";
import { HOW_IT_WORKS, LP_FAQ, LP_PAGE } from "../../lib/content";
import { ChainLightField } from "../../components/effects/lazy";
import { PageHero, Section } from "../../components/page/PagePrimitives";
import { SectionHeader } from "../../components/ui/SectionHeading";
import Letter3DButton from "../../components/ui/Letter3DButton";
import MarketAdaptCard from "../../components/sections/MarketAdaptCard";
import SplitCopy from "../../components/ui/SplitCopy";
import { LpPathCard } from "../../components/sections/HowItWorksSection";
import FAQSection from "../../components/sections/FAQSection";
import NudgeBanner from "../../components/sections/NudgeBanner";
import EcosystemSection from "../../components/sections/EcosystemSection";

// Liquidity Providers page: the LP side of the homepage pitch. Hero with one CTA (Explore
// DTFs), "Put your capital to work" (SplitCopy), the Ecosystem (managers and LPs, moved here
// from the homepage), How it works ("Their strategy. Your opportunity.": title left, the LP pitch
// and Explore DTFs right, then the LP path card), "What happens when you subscribe?" (copy left,
// an animated market/rebalance card right) and a closing banner with LP copy.

export default function LiquidityProvidersContent() {
  const { hero, capital, subscribe, steps, banner } = LP_PAGE;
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

      {/* Two ways to earn: managers and LPs (moved here from the homepage) */}
      <EcosystemSection />

      {/* LP steps: title left, the LP pitch + Explore DTFs right, then the How it works LP card
          (scene and steps only) */}
      <Section>
        <SectionHeader
          className="mb-[60px] lg:mb-[84px]" // 50% more space under the heading than the default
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

      {/* What happens when you subscribe */}
      <Section>
        <SplitCopy eyebrow={subscribe.eyebrow} heading={subscribe.heading} body={subscribe.body} tagline={subscribe.tagline} visual={<MarketAdaptCard />} />
      </Section>

      {/* Investor questions, answered from the docs (same section as the homepage FAQ) */}
      <FAQSection
        eyebrow="Before you deposit"
        headingLines={["Know before", "you invest."]}
        lead="Straight answers for LPs on depositing, withdrawing, fees and risk, from the Dexponent docs."
        items={LP_FAQ}
      />

      <NudgeBanner content={banner} />
    </>
  );
}
