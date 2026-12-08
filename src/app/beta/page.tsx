import React from "react";
import type { Metadata } from "next";
import BetaContent from "./BetaContent";
import { pageMeta } from "../../lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Dexponent Beta: Index, Spot & Perpetual DTFs on Base",
  description:
    "Explore Index, Spot and Perpetual DTFs with real assets in the Dexponent beta on Base mainnet. Join as a liquidity provider or apply to launch your own DTF.",
  path: "/beta",
});

export default function BetaPage() {
  return <BetaContent />;
}
