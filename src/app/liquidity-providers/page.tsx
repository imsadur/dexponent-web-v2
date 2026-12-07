import React from "react";
import type { Metadata } from "next";
import LiquidityProvidersContent from "./LiquidityProvidersContent";

export const metadata: Metadata = {
  title: "Dexponent | Liquidity Providers",
  description:
    "Invest in strategies, not just tokens. Discover DTFs created by everyday traders and deposit into the ones that suit your goals and risk appetite.",
  openGraph: {
    title: "Dexponent for Liquidity Providers",
    description: "Discover strategies created by everyday traders and explore new ways to earn with your crypto.",
    url: "https://dexponent.com/liquidity-providers",
    siteName: "Dexponent",
    images: [{ url: "/images/og-image.png", width: 1200, height: 630 }],
    type: "website",
  },
};

export default function LiquidityProvidersPage() {
  return <LiquidityProvidersContent />;
}
