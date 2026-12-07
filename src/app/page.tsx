import React from "react";
import HeroSection from "../components/sections/HeroSection";
import TradeForOthers from "../components/sections/TradeForOthers";
import PersonasSection from "../components/sections/PersonasSection";
import HowItWorksSection from "../components/sections/HowItWorksSection";
import FAQSection from "../components/sections/FAQSection";
import NudgeBanner from "../components/sections/NudgeBanner";

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <HeroSection />

      {/* Why trade only for yourself: manager pitch after the token strip */}
      <TradeForOthers />

      {/* Built for people like you: six manager personas */}
      <PersonasSection />

      {/* How It Works */}
      <HowItWorksSection />

      {/* FAQ */}
      <FAQSection />

      {/* Join nudge banner */}
      <NudgeBanner />
    </>
  );
}
