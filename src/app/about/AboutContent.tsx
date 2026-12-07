"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { GeistSans } from "geist/font/sans";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ABOUT } from "../../lib/content";
import { EASE, GEIST_HEADING, PageHero, Section, fadeUp } from "../../components/page/PagePrimitives";
import { RevealHeading, SectionEyebrow, SectionHeader } from "../../components/ui/SectionHeading";
import WorldPresenceMap from "../../components/effects/WorldPresenceMap";
import { ShieldLayers, DataRingsPortal } from "../../components/effects/lazy";
import { PROTECTION_LAYERS_IMG } from "../../components/effects/sceneConfig";
import NudgeBanner from "../../components/sections/NudgeBanner";

// Same section language as the DTF guide and homepage: two-column SectionHeader title blocks
// (green eyebrow, clipped line-reveal H2, right-aligned aside), #161719 cards, no dividers
// between sections (DESIGN.md §8b).

const lines = (h: string | string[]) => (Array.isArray(h) ? h : [h]);

export default function AboutContent() {
  const [office, setOffice] = useState<number | null>(null);

  return (
    <>
      <PageHero
        backdrop={<DataRingsPortal />}
        eyebrow={ABOUT.hero.eyebrow}
        titleLines={ABOUT.hero.titleLines}
        lead={ABOUT.hero.lead}
        ctas={ABOUT.hero.ctas}
      />

      {/* What we're building (Figma 340:522): copy | security-stack scene | pillars */}
      <MissionSection />

      {/* Presence: intro + office list on the left, animated world map on the right. Hovering
          an office (list or map) highlights that country. */}
      <Section className="overflow-hidden">
        <SectionHeader mark={false} eyebrow={ABOUT.presence.eyebrow} headingLines={lines(ABOUT.presence.heading)} aside={ABOUT.presence.body} />
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,34%)_1fr] lg:gap-16">
          <div className="flex flex-col gap-10">
            <motion.ul
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              variants={{ visible: { transition: { staggerChildren: 0.06, delayChildren: 0.3 } } }}
              className="grid grid-cols-2 gap-3"
              onMouseLeave={() => setOffice(null)}
            >
              {ABOUT.presence.offices.map((o, i) => (
                <motion.li
                  key={o.name}
                  variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } }}
                >
                  <button
                    type="button"
                    onMouseEnter={() => setOffice(i)}
                    onFocus={() => setOffice(i)}
                    onBlur={() => setOffice(null)}
                    aria-pressed={office === i}
                    className={`flex w-full items-center gap-3 rounded-[12px] px-4 py-3 text-left transition-colors duration-500 sm:px-5 sm:py-4 ${
                      office === i ? "bg-[#1a1c1e]" : "bg-[#161719]"
                    }`}
                  >
                    <span
                      className={`relative size-9 shrink-0 overflow-hidden rounded-full ring-1 transition-[box-shadow,transform] duration-500 ${
                        office === i ? "scale-105 ring-[#3dc486]" : "ring-white/15"
                      }`}
                    >
                      <img src={o.flag} alt="" aria-hidden className="size-full object-cover" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className={`text-[17px] leading-[24px] transition-colors duration-500 sm:text-[18px] ${office === i ? "text-[#3dc486]" : "text-white"}`}>
                        {o.name}
                      </span>
                      <span className="truncate text-[13px] leading-[18px] text-white/50">{o.city}</span>
                    </span>
                    <span className="live-dot text-[8px] text-[#3dc486]" aria-hidden>
                      ●
                    </span>
                  </button>
                </motion.li>
              ))}
            </motion.ul>
          </div>

          <motion.div {...fadeUp(0.2)} className="relative">
            {/* soft brand glow behind the map */}
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-[10%]"
              style={{ background: "radial-gradient(50% 50% at 55% 45%, rgba(61,196,134,0.10), transparent 70%)" }}
            />
            <WorldPresenceMap offices={ABOUT.presence.offices} active={office} onActiveChange={setOffice} />
          </motion.div>
        </div>
      </Section>

      {/* Company: full-bleed office photo behind centred copy, with scroll parallax */}
      <CompanySection />

      <NudgeBanner />
    </>
  );
}

// Company: the office photo fills the whole section (no card). The photo is taller than the
// section and drifts as the section scrolls past, so more of it is revealed while scrolling.
// Company (Figma 337:486): the office photo fills the whole section, under a flat 50% black wash.
// The photo is taller than the section and drifts as the section scrolls past, so more of it is
// revealed while scrolling. Copy centred: 88px Dex logo, green eyebrow, 48/74 semibold name,
// 24/32 incorporation line, then the registered office (label semibold) at 20/32.
function CompanySection() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-14%", "14%"]);
  const [incorporated, office] = ABOUT.company.lines;

  return (
    <section
      ref={ref}
      className={`${GeistSans.className} relative flex min-h-[560px] items-center overflow-hidden bg-[#0d0f0f] section-y lg:min-h-[700px]`}
    >
      <motion.div aria-hidden style={{ y }} className="absolute inset-x-0 -inset-y-[16%]">
        <Image src="/images/about/office-city.jpg" alt="" fill sizes="100vw" className="object-cover object-center" />
      </motion.div>
      <div aria-hidden className="absolute inset-0 bg-black/50" />
      <div className="page-container relative">
        <motion.div {...fadeUp(0)} className="mx-auto flex max-w-[1076px] flex-col items-center gap-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: EASE }}
            className="relative size-[88px] shrink-0"
          >
            <img src="/images/about/company-logo.svg" alt="Dexponent" width={54.752} height={69.667} className="absolute left-[19.13px] top-[8.25px] h-[69.667px] w-[54.752px] max-w-none" />
          </motion.div>
          <div className="flex w-full flex-col items-center gap-1">
            <p className="text-[16px] uppercase leading-[24px] text-[#3dc486] sm:text-[20px]">{ABOUT.company.eyebrow}</p>
            <h2 className={`${GEIST_HEADING} text-[36px] font-medium leading-[44px] text-white sm:text-[48px] sm:leading-[58px]`}>
              {ABOUT.company.name}
            </h2>
            <p className="text-[18px] leading-[28px] text-white [text-wrap:balance] sm:text-[22px] sm:leading-[30px]">{incorporated}</p>
            <p className="mt-6 text-[16px] leading-[28px] text-white [text-wrap:balance] sm:mt-8 sm:text-[18px] sm:leading-[28px]">
              <span className="font-semibold">{office.label}</span>
              <br />
              {office.lines.map((l, k) => (
                <React.Fragment key={l}>
                  {k > 0 && <br className="hidden sm:block" />}
                  {k > 0 && " "}
                  {l}
                </React.Fragment>
              ))}
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

// What we're building (Figma 340:522). Three columns on lg over the hex-circuit backdrop:
//  - left (395/1360): eyebrow + heading at the top, the two-paragraph body at the bottom;
//  - middle (430/1360): ShieldLayers, the Figma glass security stack, one plate per pillar;
//  - right (459/1360): the pillars (28/32 semibold title, 20/32 light body at 80%).
// The highlighted pillar lights its layer: hover/focus picks one, otherwise it cycles every 3.2s.
// Stacks below lg (copy, scene, pillars).
function MissionSection() {
  const [hover, setHover] = useState<number | null>(null);
  const [auto, setAuto] = useState(0);
  const [noGL, setNoGL] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce || hover !== null) return;
    const id = window.setInterval(() => setAuto((a) => (a + 1) % ABOUT.pillars.length), 3200);
    return () => window.clearInterval(id);
  }, [reduce, hover]);
  const active = hover ?? (reduce ? null : auto);
  const split = ABOUT.mission.body.indexOf("Track your");
  const paras = split > 0 ? [ABOUT.mission.body.slice(0, split).trim(), ABOUT.mission.body.slice(split)] : [ABOUT.mission.body];

  return (
    <section className={`${GeistSans.className} relative overflow-hidden bg-[#0d0f0f] section-y`}>
      <img
        src="/images/about/hex-circuit.svg"
        alt=""
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full max-w-none object-cover"
      />
      <div className="page-container relative">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,395fr)_minmax(0,430fr)_minmax(0,459fr)] lg:gap-[38px] xl:gap-[38px]">
          {/* Copy */}
          <div className="flex flex-col justify-between gap-8">
            <div className="flex flex-col items-start gap-[12px]">
              <SectionEyebrow mark={false}>{ABOUT.mission.eyebrow}</SectionEyebrow>
              <RevealHeading lines={lines(ABOUT.mission.heading)} />
            </div>
            <motion.div {...fadeUp(0.3)} className="flex flex-col gap-[26px] text-[16px] font-light leading-[26px] text-white/80 sm:text-[18px]">
              {paras.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </motion.div>
          </div>

          {/* Scene */}
          <motion.div
            {...fadeUp(0.15)}
            className="radius-graphic relative mx-auto aspect-[430/580] w-full max-w-[430px] overflow-hidden bg-[#01f976] lg:aspect-auto lg:min-h-[520px] lg:max-w-none"
          >
            {/* Figma "Neon Glass Security Stack" on its own bright green field (no border). The
                static artwork is shown while the texture loads and without WebGL. */}
            <Image src={PROTECTION_LAYERS_IMG} alt="" fill sizes="(min-width: 1024px) 33vw, 100vw" className="scale-[0.7] object-cover" />
            {!noGL && <ShieldLayers active={active} onFail={() => setNoGL(true)} />}
          </motion.div>

          {/* Pillars */}
          <ul className="flex flex-col gap-[12px]" onMouseLeave={() => setHover(null)}>
            {ABOUT.pillars.map((p, i) => (
              <motion.li
                key={p.title}
                {...fadeUp(0.1 + i * 0.1)}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                className="flex flex-col gap-2 rounded-[12px] py-[29px]"
              >
                <h3
                  className={`${GEIST_HEADING} text-[24px] font-semibold leading-[30px] transition-colors duration-500 sm:text-[28px] sm:leading-[34px] ${
                    active === i ? "text-[#3dc486]" : "text-white"
                  }`}
                >
                  {p.title}
                </h3>
                <p className="py-[10px] text-[16px] font-light leading-[26px] text-white/80 sm:text-[18px] sm:leading-[28px]">{p.body}</p>
                {"link" in p && p.link && (
                  <a
                    href={p.link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="roll-link text-[18px] font-light uppercase leading-[32px] text-white/80 sm:text-[20px]"
                  >
                    {p.link.text} ↗
                  </a>
                )}
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
