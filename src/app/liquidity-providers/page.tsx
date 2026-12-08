import React from "react";
import type { Metadata } from "next";
import LiquidityProvidersContent from "./LiquidityProvidersContent";
import { pageMeta } from "../../lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Dexponent for Liquidity Providers: Invest in Strategies",
  description:
    "Invest in strategies, not just tokens. Discover trader-run DTFs on Dexponent, deposit USDC into non-custodial vaults on Base and track every position onchain.",
  path: "/liquidity-providers",
});

export default function LiquidityProvidersPage() {
  return <LiquidityProvidersContent />;
}
