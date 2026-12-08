import React from "react";
import type { Metadata } from "next";
import LegalDocument, { type LegalDoc } from "../../components/page/LegalDocument";
import doc from "../../content/legal/terms.json";
import { pageMeta } from "../../lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Dexponent Terms of Use",
  description:
    "Read the Dexponent Terms of Use: the terms that govern your access to and use of the Dexponent interface, DTFs and related services.",
  path: "/terms",
});

export default function Page() {
  return <LegalDocument doc={doc as LegalDoc} current="/terms" />;
}
