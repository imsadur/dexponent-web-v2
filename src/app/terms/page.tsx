import React from "react";
import type { Metadata } from "next";
import LegalDocument, { type LegalDoc } from "../../components/page/LegalDocument";
import doc from "../../content/legal/terms.json";

export const metadata: Metadata = {
  title: "Dexponent | Terms of Use",
  description: "The terms that govern your access to and use of the Dexponent interface.",
  openGraph: {
    title: "Dexponent Terms of Use",
    description: "The terms that govern your access to and use of the Dexponent interface.",
    url: "https://dexponent.com/terms",
    siteName: "Dexponent",
    images: [{ url: "/images/og-image.png", width: 1200, height: 630 }],
    type: "website",
  },
};

export default function Page() {
  return <LegalDocument doc={doc as LegalDoc} current="/terms" />;
}
