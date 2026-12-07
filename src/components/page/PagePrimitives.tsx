"use client";

import React, { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { GeistSans } from "geist/font/sans";
import { useLoaderDone } from "../../lib/loader";
import Letter3DButton from "../ui/Letter3DButton";
import { RevealHeading, SectionEyebrow, StaticEyebrow } from "../ui/SectionHeading";
import { AutoStepTimeline, type Step } from "../ui/StepTimeline";

// Building blocks for inner pages, encoding DESIGN.md and matching the homepage sections
// (Capabilities / How it works / FAQ): Geist only, .page-container gutters, 120px section
// rhythm, green Dex-mark eyebrows, clipped heading reveals, #161719 cards, step timelines,
// Letter3DButton CTAs. Compose pages from these instead of styling sections ad hoc.

export const EASE = [0.22, 1, 0.36, 1] as const;
export const VIEWPORT = { once: true, margin: "-80px" } as const;

// Geist headings must opt out of the global h1–h4 Archivo rule (DESIGN.md §3).
export const GEIST_HEADING = "tracking-normal [font-family:inherit] [font-variation-settings:normal]";

export const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: VIEWPORT,
  transition: { duration: 0.7, ease: EASE, delay },
});

export function Section({
  children,
  className = "",
  id,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={`${GeistSans.className} relative bg-[#0d0f0f] section-y ${className}`}>
      <div className="page-container">{children}</div>
    </section>
  );
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-[16px] font-normal uppercase leading-[24px] text-white/80 sm:text-[20px] ${className}`}>{children}</p>
  );
}

// Lines rise out of clipped boxes, one after another. The trigger sits on the heading itself.
function RevealLines({
  lines,
  as = "h2",
  className,
  animate,
}: {
  lines: string[];
  as?: "h1" | "h2";
  className: string;
  animate?: "visible" | "hidden";
}) {
  const Tag = as === "h1" ? motion.h1 : motion.h2;
  const trigger = animate ? { animate } : { whileInView: "visible", viewport: VIEWPORT };
  return (
    <Tag
      initial="hidden"
      {...trigger}
      variants={{ visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } }}
      className={`${GEIST_HEADING} ${className}`}
    >
      {lines.map((line) => (
        <span key={line} className="block overflow-hidden pb-[0.06em]">
          <motion.span
            className="block"
            variants={{
              hidden: { y: "110%", opacity: 0 },
              visible: { y: "0%", opacity: 1, transition: { duration: 0.9, ease: EASE } },
            }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

// Vertical title block, same type as the homepage section titles (eyebrow 20px green with
// the Dex mark, H2 48/58 rising line by line, lead 18/26 light). For the two-column
// variant with an aside use SectionHeader from ui/SectionHeading.
export function SectionIntro({
  eyebrow,
  heading,
  lead,
  className = "",
}: {
  eyebrow?: string;
  heading: string | string[];
  lead?: string;
  className?: string;
}) {
  return (
    <div className={`flex max-w-[760px] flex-col items-start gap-[12px] ${className}`}>
      {eyebrow && <SectionEyebrow mark={false}>{eyebrow}</SectionEyebrow>}
      <RevealHeading lines={Array.isArray(heading) ? heading : [heading]} />
      {lead && (
        <motion.p {...fadeUp(0.3)} className="text-[16px] font-light leading-[26px] text-white/80 sm:text-[18px]">
          {lead}
        </motion.p>
      )}
    </div>
  );
}

type Cta = { text: string; href: string };

// Paired CTAs: same size, side by side, letter-3D-swap hover (DESIGN.md §5).
export function CtaPair({ primary, secondary, className = "" }: { primary: Cta; secondary?: Cta; className?: string }) {
  const external = (href: string) => /^https?:\/\//.test(href);
  return (
    <div className={`flex flex-row gap-3 sm:gap-[24px] ${className}`}>
      <Letter3DButton
        href={primary.href}
        text={primary.text}
        external={external(primary.href)}
        icon="/images/hero/arrow-up-right-ink.svg"
        className="bg-[#3dc486]"
        textClassName="text-[#0d0f0f]"
        sizeClassName="h-[54px] sm:w-[190px]"
      />
      {secondary && (
        <Letter3DButton
          href={secondary.href}
          text={secondary.text}
          external={external(secondary.href)}
          icon="/images/nudge/arrow-up-right-dark.svg"
          className="bg-white"
          textClassName="text-[#0d0f0f] opacity-80"
          sizeClassName="h-[54px] sm:w-[190px]"
        />
      )}
    </div>
  );
}

// "Live" pill from the hero: #D03F05 hairline, blinking dot, stars on the outline.
export function LiveBadge({ children }: { children: ReactNode }) {
  return (
    <p className="star-ring relative inline-flex items-center gap-[6px] rounded-[82.6px] border-[0.826px] border-[#8b5cf6] bg-[rgba(139,92,246,0.12)] px-[16.5px] py-[8.26px] uppercase leading-[19.8px] text-[#c4b5fd]">
      <span className="live-dot text-[13.2px]" aria-hidden>
        ●
      </span>
      <span className="text-[14px] sm:text-[16.5px]">{children}</span>
    </p>
  );
}

// Inner-page hero: clears the floating nav, soft brand glows, entrance waits for the loader.
export function PageHero({
  badge,
  eyebrow,
  titleLines,
  lead,
  ctas,
  children,
  backdrop,
  align = "left",
}: {
  backdrop?: ReactNode; // replaces the default corner glows (e.g. DotWaveField)
  align?: "left" | "center"; // center: eyebrow, title, lead and CTAs centred on the page
  badge?: string;
  eyebrow?: string;
  titleLines: string[];
  lead?: string | string[]; // array: each item starts a new line from sm up (wraps naturally on phones)
  ctas?: { primary: Cta; secondary?: Cta };
  children?: ReactNode;
}) {
  const ready = useLoaderDone();
  const state = ready ? "visible" : "hidden";
  const center = align === "center";
  const reduce = useReducedMotion();

  // Scroll hand-off (as on the homepage): the hero is sticky at the back and the next section
  // slides up over it. It scrolls normally until its bottom is in view (top = viewport - hero
  // height when taller than the screen), then stays pinned for `pin` px while it is covered.
  // The wrapper is hero + pin tall (an explicit height: sticky is bounded by the parent's content
  // box, so padding would not count) and pulls the next section back up by `pin`, so the layout
  // does not move. While covered, the copy drifts up and fades and the hero dims, so the overlap reads
  // as depth. Heroes always open the page, so progress comes straight from the page scroll.
  const heroRef = useRef<HTMLElement>(null);
  const [geo, setGeo] = useState({ h: 0, top: 0, start: 0, pin: 0 });
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const update = () => {
      const h = el.offsetHeight, vh = window.innerHeight;
      setGeo({ h, top: Math.min(0, vh - h), start: Math.max(0, h - vh), pin: Math.min(h, vh) });
    };
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update);
    update();
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);
  const { scrollY } = useScroll();
  // Function transforms on purpose (see HeroSection: avoids the native ScrollTimeline path).
  const cover = useTransform(scrollY, (y) => (geo.pin ? Math.min(1, Math.max(0, (y - geo.start) / geo.pin)) : 0));
  const copyY = useTransform(cover, (v) => (reduce ? 0 : v * -120));
  const copyOpacity = useTransform(cover, (v) => (reduce ? 1 : Math.max(0, 1 - v / 0.6)));
  const dim = useTransform(cover, (v) => v * 0.6);
  const fade = (delay: number) => ({
    initial: "hidden",
    animate: state,
    variants: {
      hidden: { opacity: 0, y: 18 },
      visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE, delay } },
    },
  });

  return (
    <div className="relative" style={geo.h ? { height: geo.h + geo.pin, marginBottom: -geo.pin } : undefined}>
    <section
      ref={heroRef}
      style={{ top: geo.top }}
      className={`${GeistSans.className} sticky z-0 overflow-hidden bg-[#05070b] pb-[128px] pt-[240px] lg:pb-[256px] lg:pt-[318px]`}
    >
      {backdrop ? (
        <>
          {backdrop}
          {/* Keep the copy readable (shade behind it: left side, or the middle when centred)
              and melt the bottom edge into the next section. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background: `${
                center
                  ? "radial-gradient(ellipse 48% 52% at 50% 52%, rgba(5,7,11,0.72) 0%, rgba(5,7,11,0.4) 55%, rgba(5,7,11,0) 100%)"
                  : "linear-gradient(90deg, rgba(5,7,11,0.78) 0%, rgba(5,7,11,0.45) 45%, rgba(5,7,11,0) 75%)"
              }, linear-gradient(to bottom, rgba(5,7,11,0.35) 0%, transparent 25%, transparent 70%, #0d0f0f 100%)`,
            }}
          />
        </>
      ) : (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              // first (topmost) layer melts the hero's bottom edge into the #0d0f0f page so no seam reads as a divider
              "linear-gradient(to bottom, transparent 60%, #0d0f0f 100%), radial-gradient(60% 70% at 85% 0%, rgba(61,196,134,0.18), transparent 60%), radial-gradient(50% 60% at 0% 100%, rgba(201,122,50,0.16), transparent 60%)",
          }}
        />
      )}
      <motion.div
        style={{ y: copyY, opacity: copyOpacity }}
        className={`page-container relative flex flex-col gap-[24px] ${center ? "items-center text-center" : ""}`}
      >
        {(badge || eyebrow) && (
          <motion.div {...fade(0.05)} className={`flex flex-col gap-4 ${center ? "items-center" : "items-start"}`}>
            {badge && <LiveBadge>{badge}</LiveBadge>}
            {eyebrow && <StaticEyebrow mark={false}>{eyebrow}</StaticEyebrow>}
          </motion.div>
        )}
        <RevealLines
          as="h1"
          lines={titleLines}
          animate={state}
          className="max-w-[900px] text-[44px] font-medium leading-[48px] text-white sm:text-[60px] sm:leading-[64px] lg:text-[72px] lg:leading-[75px]"
        />
        {lead && (
          <motion.p {...fade(0.45)} className="max-w-[720px] text-[18px] font-light leading-[26px] text-white/80 sm:text-[22px] sm:leading-[30px]">
            {Array.isArray(lead)
              ? lead.map((l, i) => (
                  <React.Fragment key={l}>
                    {i > 0 && <br className="hidden sm:block" />}
                    {i > 0 && " "}
                    {l}
                  </React.Fragment>
                ))
              : lead}
          </motion.p>
        )}
        {ctas && (
          <motion.div {...fade(0.6)} className={`mt-2 ${center ? "w-full" : ""}`}>
            <CtaPair {...ctas} className={center ? "justify-center" : ""} />
          </motion.div>
        )}
        {children && <motion.div {...fade(0.7)}>{children}</motion.div>}
      </motion.div>
      {/* Dims the hero as the next section covers it. */}
      <motion.div aria-hidden style={{ opacity: dim }} className="pointer-events-none absolute inset-0 z-[1] bg-black" />
    </section>
    </div>
  );
}

// Surface card, same as the homepage How it works cards: #161719, 16px radius, no border,
// lightens to #1A1C1E on hover.
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`h-full rounded-[16px] bg-[#161719] px-6 py-[29px] transition-colors duration-500 hover:bg-[#1a1c1e] sm:px-8 sm:py-[38px] ${className}`}>
      {children}
    </div>
  );
}

// Icon tile used on cards (green glyph on a faint green square).
export function IconTile({ children }: { children: ReactNode }) {
  return (
    <div className="flex size-11 shrink-0 items-center justify-center rounded-[10px] border border-[#3dc486]/25 bg-[#3dc486]/10 text-[#3dc486] transition-transform duration-500 group-hover:-translate-y-0.5">
      {children}
    </div>
  );
}

// Numbered steps: the homepage How it works timeline, walking itself through the steps.
export function StepList({ steps }: { steps: Step[] }) {
  return <AutoStepTimeline steps={steps} />;
}

// Horizontal step rail (roadmaps, lifecycles): the timeline's 32px nodes on a rail whose green
// fill grows up to the last `done` step when it scrolls into view. Vertical on phones.
export function RailSteps({
  steps,
  done = -1,
}: {
  steps: { title: string; body?: string; status?: string; live?: boolean }[];
  done?: number;
}) {
  const n = steps.length;
  const fill = n > 1 ? Math.max(0, done) / (n - 1) : 1;
  return (
    <motion.div initial="hidden" whileInView="visible" viewport={VIEWPORT} className="relative">
      <ol
        className="relative grid grid-cols-1 gap-6 sm:[grid-template-columns:repeat(var(--n),minmax(0,1fr))]"
        style={{ ["--n" as string]: n }}
      >
        {/* Horizontal rail (sm+), node centre to node centre. */}
        <span aria-hidden className="absolute top-[15px] hidden h-px bg-white/10 sm:block" style={{ left: 16, right: `calc(${100 / n}% - 16px)` }}>
          <motion.span
            className="absolute inset-y-0 left-0 block w-full origin-left bg-gradient-to-r from-[#3dc486] to-[#3dc486]/40"
            variants={{ hidden: { scaleX: 0 }, visible: { scaleX: fill, transition: { duration: 1.2, ease: EASE, delay: 0.2 } } }}
          />
        </span>
        {/* Vertical rail (phones). */}
        <span aria-hidden className="absolute bottom-4 left-[15px] top-4 w-px bg-white/10 sm:hidden">
          <motion.span
            className="absolute inset-x-0 top-0 block h-full origin-top bg-gradient-to-b from-[#3dc486] to-[#3dc486]/40"
            variants={{ hidden: { scaleY: 0 }, visible: { scaleY: fill, transition: { duration: 1.2, ease: EASE, delay: 0.2 } } }}
          />
        </span>
        {steps.map((step, i) => {
          const isDone = i <= done;
          return (
            <motion.li
              key={step.title}
              variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE, delay: 0.1 + i * 0.08 } } }}
              className="group relative flex gap-4 sm:flex-col sm:gap-4 sm:pr-4"
            >
              <span
                className={`relative z-[1] flex size-[32px] shrink-0 items-center justify-center rounded-full border text-[13px] font-medium tabular-nums transition-all duration-500 group-hover:scale-110 ${
                  step.live
                    ? "border-[#3dc486] bg-[#3dc486] text-[#0d0f0f] shadow-[0_0_0_6px_rgba(61,196,134,0.15)]"
                    : isDone
                      ? "border-[#3dc486]/70 bg-[#0d0f0f] text-[#3dc486]"
                      : "border-white/15 bg-[#0d0f0f] text-white/50 group-hover:border-white/40"
                }`}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex min-w-0 flex-col gap-1 pt-[3px] sm:pt-0">
                <span className="text-[18px] font-semibold leading-[24px] text-white">{step.title}</span>
                {step.status && (
                  <span className={`flex items-center gap-1.5 text-[13px] uppercase tracking-[0.04em] ${step.live ? "text-[#3dc486]" : "text-white/50"}`}>
                    {step.live && (
                      <span className="live-dot text-[9px]" aria-hidden>
                        ●
                      </span>
                    )}
                    {step.status}
                  </span>
                )}
                {step.body && <span className="text-[15px] font-light leading-[22px] text-white/60 sm:text-[16px] sm:leading-[24px]">{step.body}</span>}
              </span>
            </motion.li>
          );
        })}
      </ol>
    </motion.div>
  );
}

// Segmented pill tabs: the active pill (brand green on ink) slides between tabs.
export function PillTabs({
  items,
  active,
  onChange,
}: {
  items: string[];
  active: number;
  onChange: (i: number) => void;
}) {
  const id = useId();
  return (
    <div role="tablist" className="inline-flex flex-wrap gap-1.5 rounded-full bg-[#161719] p-1.5">
      {items.map((label, i) => (
        <button
          key={label}
          role="tab"
          aria-selected={active === i}
          onClick={() => onChange(i)}
          className={`relative rounded-full px-5 py-2 text-[14px] font-medium transition-colors duration-300 ${
            active === i ? "text-[#0d0f0f]" : "text-white/80 hover:text-white"
          }`}
        >
          {active === i && (
            <motion.span
              layoutId={`pill-${id}`}
              className="absolute inset-0 rounded-full bg-[#3dc486]"
              transition={{ type: "spring", stiffness: 380, damping: 34 }}
            />
          )}
          <span className="relative">{label}</span>
        </button>
      ))}
    </div>
  );
}
