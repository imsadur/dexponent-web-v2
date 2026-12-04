import React from "react";
import type { Metadata } from "next";
import BetaContent from "./BetaContent";

export const metadata: Metadata = {
  title: "Dexponent | Beta",
  description:
    "Explore Index, Spot and Perpetual DTFs using real assets on Base mainnet beta. Join as an LP or apply to launch a DTF.",
  openGraph: {
    title: "Dexponent Beta",
    description: "DTF beta on Base. Managers operate strategies, LPs hold shares.",
    url: "https://dexponent.com/beta",
    siteName: "Dexponent",
    images: [{ url: "/images/og-image.png", width: 1200, height: 630 }],
    type: "website",
  },
};

export default function BetaPage() {
  return <BetaContent />;
}
