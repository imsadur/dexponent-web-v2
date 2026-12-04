import React from "react";
import type { Metadata } from "next";
import ContactContent from "./ContactContent";

export const metadata: Metadata = {
  title: "Dexponent | Contact",
  description: "Reach the Dexponent team by email or join the community.",
  openGraph: {
    title: "Dexponent Contact",
    description: "Reach the Dexponent team by email or join the community.",
    url: "https://dexponent.com/contact",
    siteName: "Dexponent",
    images: [{ url: "/images/og-image.png", width: 1200, height: 630 }],
    type: "website",
  },
};

export default function Page() {
  return <ContactContent />;
}
