import React from "react";
import type { Metadata } from "next";
import LegalDocument, { type LegalDoc } from "../../components/page/LegalDocument";
import doc from "../../content/legal/risk.json";
import { pageMeta } from "../../lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Dexponent Risk Disclosure",
  description:
    "Understand the key risks of using Dexponent and DeFi, including smart contract, market, liquidity, regulatory and third-party risks, before you deposit.",
  path: "/risk",
});

export default function Page() {
  return <LegalDocument doc={doc as LegalDoc} current="/risk" />;
}
