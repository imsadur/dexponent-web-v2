import React from "react";
import type { Metadata } from "next";
import AboutContent from "./AboutContent";

export const metadata: Metadata = {
  title: "Dexponent | About",
  description: "The team building onchain funds for everyone, and where we operate.",
  openGraph: {
    title: "Dexponent About",
    description: "The team building onchain funds for everyone, and where we operate.",
    url: "https://dexponent.com/about",
    siteName: "Dexponent",
    images: [{ url: "/images/og-image.png", width: 1200, height: 630 }],
    type: "website",
  },
};

export default function Page() {
  return <AboutContent />;
}
