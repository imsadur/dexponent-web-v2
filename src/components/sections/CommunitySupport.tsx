"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { CONTACT, PROTOCOL } from "../../lib/content";
import * as LINKS from "../../lib/links";
import Letter3DButton from "../ui/Letter3DButton";
import { EASE, SectionHeader } from "../ui/SectionHeading";

// "Community & support" bento, shared by the Protocol page (in place of the nudge banner) and
// the Contact page (DESIGN.md §8b). Grid: a featured community card (title, sub text, a
// fixed-height live chat thread, Join Telegram (main) and Join Discord CTAs with X, LinkedIn
// and Reddit icon buttons on the same row),
// one wide link card and two small link cards. Cards lift on hover; arrows nudge.
// Defaults are the Protocol page's copy and cards; pages override the header and cards.

export type BentoCard = { eyebrow: string; title: string; body: string; href: string };

const isExternal = (href: string) => /^https?:\/\//.test(href) || href.startsWith("mailto:");
const rise = (i: number) => ({
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.8, ease: EASE, delay: 0.06 * i },
});

const Arrow = ({ external = true }: { external?: boolean }) => (
  <span aria-hidden className="inline-block transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
    {external ? "↗" : "→"}
  </span>
);

function CardLink({ href, className = "", children }: { href: string; className?: string; children: React.ReactNode }) {
  const cls = `group flex h-full flex-col gap-3 rounded-[16px] bg-[#161719] p-6 transition-[transform,background-color] duration-500 hover:-translate-y-1 hover:bg-[#1a1c1e] sm:p-8 ${className}`;
  return isExternal(href) ? (
    <a href={href} {...(href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })} className={cls}>
      {children}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

// A small chat thread that keeps posting, newest at the bottom.
const THREAD = [
  { who: "LP", text: "How is NAV calculated for Perp DTFs?", c: "#80ffc7" },
  { who: "Team", text: "Vault + venue balances, priced from external data. Docs → Perpetual DTFs.", c: "#3dc486" },
  { who: "Manager", text: "Just configured a new Index DTF from a template.", c: "#c3a6ff" },
  { who: "Dev", text: "Where can I find share accounting details?", c: "#6fd6e6" },
  { who: "Team", text: "Performance data section in the docs covers it.", c: "#3dc486" },
];
function ChatThread() {
  const reduce = useReducedMotion();
  const [head, setHead] = useState(2);
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setHead((h) => h + 1), 2200);
    return () => window.clearInterval(id);
  }, [reduce]);
  const rows = [2, 1, 0].map((o) => ({ n: head - o, ...THREAD[(((head - o) % THREAD.length) + THREAD.length) % THREAD.length] }));
  return (
    <ul aria-hidden className="relative flex h-[212px] flex-col justify-end gap-2 overflow-hidden">
      <AnimatePresence initial={false}>
        {rows.map((r, i) => (
          <motion.li
            key={r.n}
            layout
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 0.45 + i * 0.275, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="flex h-[64px] shrink-0 items-center gap-3 rounded-[12px] bg-[#0b1a13]/80 px-4"
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-[#04100b]" style={{ backgroundColor: r.c }}>
              {r.who.slice(0, 2)}
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="text-[12px] font-medium" style={{ color: r.c }}>
                {r.who}
              </span>
              <span className="truncate text-[14px] leading-[20px] text-white/85">{r.text}</span>
            </span>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

const support = CONTACT.email.items[0];
const DEFAULT_WIDE: BentoCard = { eyebrow: support.title, title: support.address, body: support.body, href: `mailto:${support.address}` };
const DEFAULT_SMALL: [BentoCard, BentoCard] = [
  { eyebrow: "Docs", title: "Read the docs", body: "Guides, DTF types and the protocol lifecycle.", href: LINKS.DOCS.home },
  { eyebrow: "Contact", title: "Talk to us", body: "Partnerships, press and everything else.", href: LINKS.SITE.contact },
];

const arrowFor = (href: string) => <Arrow external={isExternal(href)} />;

export default function CommunitySupport({
  eyebrow = PROTOCOL.community.eyebrow,
  headingLines = ["Join an active", "developer community."],
  aside = PROTOCOL.community.body,
  wide = DEFAULT_WIDE,
  small = DEFAULT_SMALL,
}: {
  eyebrow?: string;
  headingLines?: string[];
  aside?: string;
  wide?: BentoCard;
  small?: [BentoCard, BentoCard];
} = {}) {
  const C = PROTOCOL.community;
  // Telegram and Discord already have their own CTAs; the icons cover the other channels
  const socials = LINKS.SOCIAL.filter((s) => s.label !== "Telegram" && s.label !== "Discord");

  return (
    <>
      <SectionHeader mark={false} eyebrow={eyebrow} headingLines={headingLines} aside={aside} />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        {/* Featured: community */}
        <motion.div {...rise(0)} className="md:col-span-2 lg:row-span-2">
          <div className="relative flex h-full flex-col gap-8 overflow-hidden rounded-[16px] bg-[#071e14] p-6 sm:p-8">
            <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(70% 60% at 85% 0%, rgba(61,196,134,0.28), transparent 70%)" }} />
            <div className="relative flex flex-col gap-3">
              <span className="text-[14px] uppercase tracking-[0.06em] text-[#3dc486]">Community</span>
              <h3 className="text-[28px] font-semibold leading-[34px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal]">
                Talk to LPs, managers and the team.
              </h3>
              <p className="text-[16px] font-light leading-[26px] text-white/75">{CONTACT.community.lead} Pick your channel.</p>
            </div>
            <div className="relative">
              <ChatThread />
            </div>
            <div className="relative mt-auto flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
              {/* Main channels (Telegram first, Discord second), then the other channels as icons, in one row */}
              <div className="flex flex-col gap-3 sm:flex-row">
                <Letter3DButton
                  href={C.ctas.primary.href}
                  text={C.ctas.primary.text}
                  icon="/images/hero/arrow-up-right-ink.svg"
                  className="bg-[#3dc486] !flex-none"
                  textClassName="text-[#0d0f0f]"
                  sizeClassName="h-[48px] px-[24px] w-auto"
                  iconClassName="size-[22px]"
                />
                <Letter3DButton
                  href={C.ctas.secondary.href}
                  text={C.ctas.secondary.text}
                  icon="/images/nudge/arrow-up-right-dark.svg"
                  className="bg-white !flex-none"
                  textClassName="text-[#0d0f0f] opacity-80"
                  sizeClassName="h-[48px] px-[24px] w-auto"
                  iconClassName="size-[22px]"
                />
              </div>
              <ul className="flex flex-wrap items-center gap-2 sm:ml-1">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      title={s.label}
                      className="flex size-11 items-center justify-center rounded-full border border-white/[0.12] bg-white/[0.04] transition-[transform,background-color,border-color] duration-300 hover:-translate-y-0.5 hover:border-[#3dc486]/60 hover:bg-[#3dc486]/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3dc486]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={s.icon} alt="" className="size-[18px] opacity-90" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Wide link card (Protocol: support email) */}
        <motion.div {...rise(1)} className="md:col-span-2">
          <CardLink href={wide.href}>
            <span className="text-[14px] uppercase tracking-[0.06em] text-[#3dc486]">{wide.eyebrow}</span>
            <span className="break-all text-[22px] font-medium leading-[30px] text-white sm:text-[28px] sm:leading-[36px]">
              {wide.title} {arrowFor(wide.href)}
            </span>
            <span className="text-[16px] font-light leading-[24px] text-white/70">{wide.body}</span>
          </CardLink>
        </motion.div>

        {/* Two small link cards (Protocol: Docs + Contact) */}
        {small.map((c, i) => (
          <motion.div key={c.href} {...rise(2 + i)}>
            <CardLink href={c.href}>
              <span className="text-[14px] uppercase tracking-[0.06em] text-[#3dc486]">{c.eyebrow}</span>
              <span className="text-[22px] font-medium leading-[28px] text-white">
                {c.title} {arrowFor(c.href)}
              </span>
              <span className="text-[15px] font-light leading-[22px] text-white/70">{c.body}</span>
            </CardLink>
          </motion.div>
        ))}
      </div>
    </>
  );
}
