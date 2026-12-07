"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { CONTACT } from "../../lib/content";
import * as LINKS from "../../lib/links";
import { GEIST_HEADING, PageHero, Section, SectionIntro, fadeUp } from "../../components/page/PagePrimitives";
import { CryptoGlobe } from "../../components/effects/lazy";
import CommunitySupport from "../../components/sections/CommunitySupport";
import NudgeBanner from "../../components/sections/NudgeBanner";

// Same language as the other inner pages: centred hero over a live backdrop, then the Protocol
// page's Community & support bento (shared component) and the self-serve block (title left,
// the guides as two cards side by side on the right, stacked on phones). No dividers (DESIGN.md §8b).

const [SUPPORT, GENERAL] = CONTACT.email.items;

export default function ContactContent() {
  return (
    <>
      <PageHero
        backdrop={<CryptoGlobe side="right" />}
        eyebrow={CONTACT.hero.eyebrow}
        titleLines={CONTACT.hero.titleLines}
        lead={CONTACT.hero.lead}
        ctas={CONTACT.hero.ctas}
      />

      {/* Community & support: the Protocol page bento, with the two inboxes and the docs */}
      <Section>
        <CommunitySupport
          eyebrow={CONTACT.community.eyebrow}
          headingLines={CONTACT.community.headingLines}
          aside={CONTACT.community.aside}
          wide={{ eyebrow: SUPPORT.title, title: SUPPORT.address, body: SUPPORT.body, href: `mailto:${SUPPORT.address}` }}
          small={[
            { eyebrow: GENERAL.title, title: "Email us", body: `${GENERAL.body} ${GENERAL.address}`, href: `mailto:${GENERAL.address}` },
            { eyebrow: "Docs", title: "Read the docs", body: "Guides, DTF types and the protocol lifecycle.", href: LINKS.DOCS.home },
          ]}
        />
      </Section>

      {/* Self-serve: title block left over the halftone pulse backdrop, the three guides
          stacked on the right */}
      <Section className="overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-full lg:w-[62%]">
          <img src="/images/contact/halftone-pulse.svg" alt="" className="size-full object-cover object-left" />
          {/* melt the right and bottom/top edges into the page */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(13,15,15,0) 35%, #0d0f0f 100%), linear-gradient(180deg, #0d0f0f 0%, rgba(13,15,15,0) 22%, rgba(13,15,15,0) 78%, #0d0f0f 100%)",
            }}
          />
        </div>
        <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,40%)_1fr] lg:items-center lg:gap-16">
          <SectionIntro eyebrow={CONTACT.help.eyebrow} heading={CONTACT.help.headingLines} lead={CONTACT.help.aside} />
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {CONTACT.help.links.map((l, i) => (
              <motion.li key={l.href} {...fadeUp(0.1 + i * 0.08)} className="flex">
                <Link
                  href={l.href}
                  className="group flex min-h-[220px] w-full flex-col justify-between gap-8 rounded-[16px] bg-[#021F17] px-6 py-[29px] transition-[transform,background-color] duration-500 hover:-translate-y-0.5 hover:bg-[#04291f] sm:px-8 sm:py-[38px]"
                >
                  <span
                    aria-hidden
                    className="flex size-11 shrink-0 items-center justify-center self-end rounded-full bg-white/[0.08] text-[18px] text-white transition-[transform,background-color,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:bg-[#3dc486] group-hover:text-[#0d0f0f]"
                  >
                    ↗
                  </span>
                  <span className="flex flex-col gap-2">
                    <span className={`${GEIST_HEADING} text-[24px] font-medium leading-[30px] text-white`}>{l.label}</span>
                    <span className="text-[16px] font-light leading-[24px] text-white/70">{l.body}</span>
                  </span>
                </Link>
              </motion.li>
            ))}
          </ul>
        </div>
      </Section>

      <NudgeBanner />
    </>
  );
}
