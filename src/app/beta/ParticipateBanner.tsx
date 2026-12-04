"use client";

import React from "react";
import { BETA_PAGE } from "../../lib/content";
import DualCardSection from "../../components/sections/DualCardSection";

// "Join as an LP or launch a DTF." (Figma: Dex website 2.0, "join container"), at 80% of the
// comp's card size. Each card fills with its live FeatureScene from the homepage capabilities
// (deposit for LPs, launch for managers), recoloured to the card by DualCardSection.
export default function ParticipateBanner() {
  const P = BETA_PAGE.participation;
  const [explore, launch] = P.ctas;
  const [lp, manager] = P.paths;
  return (
    <DualCardSection
      id="participate-heading"
      eyebrow={P.eyebrow}
      heading={P.heading}
      lead={P.lead}
      size="md"
      fadeTo="#071e14" // the roadmap band below
      cards={[
        { tone: "light", tag: lp.tag, title: lp.title, body: lp.body, cta: { text: lp.cta, href: explore.href }, scene: { name: "deposit", frame: [-0.04, 0.1, 0.42] } },
        { tone: "dark", tag: manager.tag, title: manager.title, body: manager.body, cta: { text: manager.cta, href: launch.href }, scene: { name: "launch", frame: [0, 0.1, 0.42] } },
      ]}
    />
  );
}
