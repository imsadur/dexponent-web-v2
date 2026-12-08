import React from "react";
import type { Metadata } from "next";
import AboutContent from "./AboutContent";
import { pageMeta } from "../../lib/seo";

export const metadata: Metadata = pageMeta({
  title: "About Dexponent",
  description:
    "Dexponent is building onchain funds for everyone: a platform where traders launch DTFs and investors access Index, Spot and Perpetual strategies on Base.",
  path: "/about",
});

export default function Page() {
  return <AboutContent />;
}
