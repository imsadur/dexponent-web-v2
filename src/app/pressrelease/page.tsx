import React from "react";
import type { Metadata } from "next";
import PressReleaseContent from "./PressReleaseContent";
import { pageMeta } from "../../lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Dexponent Press Releases & News",
  description:
    "The latest Dexponent news, press releases and product announcements, including new DTF types, partnerships and updates from the Base mainnet beta.",
  path: "/pressrelease",
});

export default function PressReleasePage() {
  return <PressReleaseContent />;
}
