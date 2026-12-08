import React from "react";
import type { Metadata } from "next";
import ContactContent from "./ContactContent";
import { pageMeta } from "../../lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Contact Dexponent",
  description:
    "Contact the Dexponent team for support, partnerships or general questions, or join the Dexponent community on Telegram, Discord and X.",
  path: "/contact",
});

export default function Page() {
  return <ContactContent />;
}
