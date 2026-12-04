"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { GeistSans } from "geist/font/sans";
import { LEGAL_NAV } from "../../lib/content";
import { EASE, GEIST_HEADING, PageHero } from "./PagePrimitives";

// Long-form legal page (Terms, Privacy, Risk). Text comes from src/content/legal/*.json,
// verbatim from the archived dexponent.com pages. Desktop: sticky contents list that
// tracks the section in view. Emails become mailto links; dexponent.com page URLs point to
// the matching local page (the old domain is offline).

export type LegalBlock = { t: "h2" | "h3" | "h4" | "p" | "li"; x: string };
export type LegalDoc = { title: string; updated: string | null; blocks: LegalBlock[] };

const LOCAL: Record<string, string> = {
  "https://dexponent.com/privacy": "/privacy",
  "https://dexponent.com/terms": "/terms",
  "https://dexponent.com/risk": "/risk",
};

const slug = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
// "7.Security Risk" → "7. Security Risk"
const tidy = (s: string) => s.replace(/^(\d+(?:\.\d+)*)\.(?=\S)/, "$1. ");

const linkClass = "text-[#3dc486] underline decoration-[#3dc486]/30 underline-offset-4 transition-colors hover:decoration-[#3dc486]";

function Rich({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s)]+|[\w.+-]+@[\w-]+\.[\w.]+)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (i % 2 === 0) return <React.Fragment key={i}>{part}</React.Fragment>;
        const trail = part.match(/[.,;:]+$/)?.[0] ?? "";
        const core = trail ? part.slice(0, -trail.length) : part;
        if (core.includes("@")) {
          return (
            <React.Fragment key={i}>
              <a href={`mailto:${core}`} className={linkClass}>{core}</a>
              {trail}
            </React.Fragment>
          );
        }
        const local = LOCAL[core.replace(/\/$/, "")];
        return (
          <React.Fragment key={i}>
            {local ? <a href={local} className={linkClass}>{core}</a> : core}
            {trail}
          </React.Fragment>
        );
      })}
    </>
  );
}

type Node = { kind: "block"; b: LegalBlock; id?: string } | { kind: "list"; items: LegalBlock[] };

export default function LegalDocument({ doc, eyebrow = "Legal", current }: { doc: LegalDoc; eyebrow?: string; current: string }) {
  // Group consecutive list items; give every h2 an anchor id.
  const { nodes, toc } = useMemo(() => {
    const nodes: Node[] = [];
    const toc: { id: string; label: string }[] = [];
    const used = new Set<string>();
    for (const b of doc.blocks) {
      if (b.t === "li") {
        const last = nodes[nodes.length - 1];
        if (last && last.kind === "list") last.items.push(b);
        else nodes.push({ kind: "list", items: [b] });
        continue;
      }
      if (b.t === "h2") {
        let id = slug(b.x) || "section";
        while (used.has(id)) id += "-2";
        used.add(id);
        toc.push({ id, label: tidy(b.x) });
        nodes.push({ kind: "block", b, id });
      } else nodes.push({ kind: "block", b });
    }
    return { nodes, toc };
  }, [doc]);

  const [active, setActive] = useState(toc[0]?.id);
  useEffect(() => {
    const els = toc.map((t) => document.getElementById(t.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-120px 0px -65% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [toc]);

  return (
    <>
      <PageHero eyebrow={eyebrow} titleLines={[tidy(doc.title)]} lead={doc.updated ? `Last updated ${doc.updated}.` : undefined}>
        <nav aria-label="Legal documents" className="flex flex-wrap gap-2">
          {LEGAL_NAV.map((l) => (
            <a
              key={l.href}
              href={l.href}
              aria-current={l.href === current ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-[14px] transition-colors ${
                l.href === current
                  ? "border-[#3dc486] bg-[#3dc486] text-[#0d0f0f]"
                  : "border-white/15 text-white/80 hover:border-white/40 hover:text-white"
              }`}
            >
              {l.label}
            </a>
          ))}
        </nav>
      </PageHero>

      <section className={`${GeistSans.className} relative bg-[#0d0f0f] py-20 lg:py-[120px]`}>
        <div className="page-container grid grid-cols-1 gap-12 lg:grid-cols-[280px_1fr] lg:gap-16">
          {toc.length > 1 && (
            <aside className="hidden lg:block">
              <nav aria-label="Contents" className="sticky top-[130px] max-h-[calc(100svh-160px)] overflow-y-auto pr-2 [scrollbar-width:thin]">
                <p className="mb-4 text-[12px] uppercase tracking-[0.08em] text-white/50">Contents</p>
                <ol className="flex flex-col gap-1 border-l border-white/10">
                  {toc.map((t) => (
                    <li key={t.id}>
                      <a
                        href={`#${t.id}`}
                        className={`-ml-px block border-l py-[6px] pl-4 text-[14px] leading-[20px] transition-colors ${
                          active === t.id ? "border-[#3dc486] text-white" : "border-transparent text-white/50 hover:text-white/80"
                        }`}
                      >
                        {t.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>
          )}

          <motion.article
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}
            className="min-w-0 max-w-[820px] text-[16px] font-light leading-[28px] text-white/80 sm:text-[17px]"
          >
            {nodes.map((n, i) => {
              if (n.kind === "list") {
                return (
                  <ul key={i} className="my-4 flex list-disc flex-col gap-2 pl-6 marker:text-[#3dc486]">
                    {n.items.map((it, j) => (
                      <li key={j}>
                        <Rich text={it.x} />
                      </li>
                    ))}
                  </ul>
                );
              }
              const { b, id } = n;
              if (b.t === "h2")
                return (
                  <h2
                    key={i}
                    id={id}
                    className={`${GEIST_HEADING} mb-4 mt-14 scroll-mt-[130px] border-t border-white/[0.08] pt-10 text-[24px] font-medium leading-[32px] text-white first:mt-0 first:border-t-0 first:pt-0 sm:text-[28px] sm:leading-[36px]`}
                  >
                    {tidy(b.x)}
                  </h2>
                );
              if (b.t === "h3")
                return (
                  <h3 key={i} className={`${GEIST_HEADING} mb-3 mt-8 text-[19px] font-medium leading-[28px] text-white sm:text-[20px]`}>
                    {tidy(b.x)}
                  </h3>
                );
              if (b.t === "h4")
                return (
                  <h4 key={i} className={`${GEIST_HEADING} mb-2 mt-6 text-[17px] font-medium leading-[26px] text-white/90`}>
                    {tidy(b.x)}
                  </h4>
                );
              return (
                <p key={i} className="my-4">
                  <Rich text={b.x} />
                </p>
              );
            })}
          </motion.article>
        </div>
      </section>
    </>
  );
}
