import React from "react";
import type { Metadata } from "next";
import LegalDocument, { type LegalDoc } from "../../components/page/LegalDocument";
import doc from "../../content/legal/risk.json";

export const metadata: Metadata = {
  title: "Dexponent | Risk Disclosure",
  description: "The most significant risks of using Dexponent and DeFi products.",
  openGraph: {
    title: "Dexponent Risk Disclosure",
    description: "The most significant risks of using Dexponent and DeFi products.",
    url: "https://dexponent.com/risk",
    siteName: "Dexponent",
    images: [{ url: "/images/og-image.png", width: 1200, height: 630 }],
    type: "website",
  },
};

export default function Page() {
  return <LegalDocument doc={doc as LegalDoc} current="/risk" />;
}
