import React from "react";
import type { Metadata } from "next";
import LegalDocument, { type LegalDoc } from "../../components/page/LegalDocument";
import doc from "../../content/legal/privacy.json";
import { pageMeta } from "../../lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Dexponent Privacy Policy",
  description:
    "The Dexponent Privacy Policy explains how Dexponent collects, uses, shares and protects your personal information when you use our website and app.",
  path: "/privacy",
});

export default function Page() {
  return <LegalDocument doc={doc as LegalDoc} current="/privacy" />;
}
