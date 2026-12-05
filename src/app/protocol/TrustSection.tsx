"use client";

import React from "react";
import { PROTOCOL } from "../../lib/content";
import FrostedCardSection from "../../components/sections/FrostedCardSection";

// "Computational DeFi Trust": the four trust pillars as numbered frosted cards over the dark
// halftone-pulse pattern.
export default function TrustSection() {
  const T = PROTOCOL.trust;
  return (
    <FrostedCardSection
      id="trust-heading"
      eyebrow={T.eyebrow}
      heading={T.heading}
      lead="Checks, roles and valuation rules that are set in code and open to inspection."
      pattern="/images/protocol/halftone-pulse.webp"
      columns={4}
      cards={T.pillars.map((p, i) => ({ mark: i + 1, title: p.title, body: p.body }))}
    />
  );
}
