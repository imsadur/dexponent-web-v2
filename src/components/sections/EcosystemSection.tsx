"use client";

import React from "react";
import { ECOSYSTEM } from "../../lib/content";
import DualCardSection from "./DualCardSection";
import { LpSubscribeGraphic, ManagerFundGraphic } from "./EcosystemGraphics";

// "The Dexponent Ecosystem" (Figma: Dex website 2.0, "Ecosystem"): centred title over the
// dot-wave field, the managers card in the logo's light green (your strategy becomes a fund subscribers
// join), the LPs card in deep green (pick another trader's strategy, your position follows it),
// in wide, short cards, and the risk line under them. Sits right above the closing (purple) banner.
export default function EcosystemSection() {
  const { eyebrow, heading, sides, disclaimer } = ECOSYSTEM;
  const [managers, lps] = sides;
  return (
    <DualCardSection
      id="ecosystem-heading"
      eyebrow={eyebrow}
      heading={heading}
      size="wide"
      footnote={disclaimer}
      cards={[
        { tone: "mint", tag: managers.eyebrow, title: managers.title, body: managers.body, cta: managers.cta, visual: <ManagerFundGraphic tone="mint" /> },
        { tone: "dark", tag: lps.eyebrow, title: lps.title, body: lps.body, cta: lps.cta, visual: <LpSubscribeGraphic tone="dark" /> },
      ]}
    />
  );
}
