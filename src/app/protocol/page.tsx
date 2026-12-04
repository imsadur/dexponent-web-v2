import React from "react";
import type { Metadata } from "next";
import ProtocolContent from "./ProtocolContent";

export const metadata: Metadata = {
  title: "Dexponent | Protocol",
  description:
    "How Dexponent's DTF protocol works: composability, ownership, on-chain verifiability and the trust model behind Index, Spot and Perpetual strategies on Base.",
  openGraph: {
    title: "Dexponent Protocol",
    description: "Tokenized assets, managed by DTFs. The mechanics behind the Base mainnet beta.",
    url: "https://dexponent.com/protocol",
    siteName: "Dexponent",
    images: [{ url: "/images/og-image.png", width: 1200, height: 630 }],
    type: "website",
  },
};

export default function ProtocolPage() {
  return <ProtocolContent />;
}
