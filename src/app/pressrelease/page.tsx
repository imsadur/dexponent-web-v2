import React from "react";
import type { Metadata } from "next";
import PressReleaseContent from "./PressReleaseContent";

export const metadata: Metadata = {
  title: "Dexponent | Press Release",
  description: "News and insights on Dexponent strategies, partnerships and product announcements.",
  openGraph: {
    title: "Dexponent Press Release",
    description: "News and insights on Dexponent strategies.",
    url: "https://dexponent.com/pressrelease",
    siteName: "Dexponent",
    images: [{ url: "/images/og-image.png", width: 1200, height: 630 }],
    type: "website",
  },
};

export default function PressReleasePage() {
  return <PressReleaseContent />;
}
