import React from "react";
import type { Metadata } from "next";
import ProtocolContent from "./ProtocolContent";
import { pageMeta } from "../../lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Dexponent Protocol: How DTFs Work Onchain",
  description:
    "How the Dexponent DTF protocol works: non-custodial vaults, onchain verifiability, defined manager permissions and the lifecycle of Index, Spot and Perp DTFs.",
  path: "/protocol",
});

export default function ProtocolPage() {
  return <ProtocolContent />;
}
