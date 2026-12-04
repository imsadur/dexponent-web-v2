import React from "react";
import type { Metadata } from "next";
import LegalDocument, { type LegalDoc } from "../../components/page/LegalDocument";
import doc from "../../content/legal/privacy.json";

export const metadata: Metadata = {
  title: "Dexponent | Privacy Policy",
  description: "How Dexponent collects, uses, shares and protects personal information.",
  openGraph: {
    title: "Dexponent Privacy Policy",
    description: "How Dexponent collects, uses, shares and protects personal information.",
    url: "https://dexponent.com/privacy",
    siteName: "Dexponent",
    images: [{ url: "/images/og-image.png", width: 1200, height: 630 }],
    type: "website",
  },
};

export default function Page() {
  return <LegalDocument doc={doc as LegalDoc} current="/privacy" />;
}
