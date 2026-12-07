"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { PROTOCOL } from "../../lib/content";
import * as LINKS from "../../lib/links";
import Letter3DButton from "../../components/ui/Letter3DButton";
import { HowItWorksStage } from "../../components/effects/lazy";
import ScrollTabs, { usePanelVariants, type PanelArgs } from "../../components/ui/ScrollTabs";

// "Who's involved", on the same ScrollTabs mechanics as DTF types: the role names are the big
// list on the left (pinned scroll on desktop, tabs + swipe below lg), the role panel on the
// right. Each panel opens with a live visual: the LP journey and the manager journey from the
// How it works scenes (cycling through their steps), and an example onchain record feed for
// developers.

type Btn = { text: string; href: string; primary?: boolean };
type Role = { label: string; eyebrow: string; accent: string; title: string; paragraphs: string[]; items?: { title: string; body: string }[]; ctas: Btn[] };

const ROLES: Role[] = [
  {
    label: "Liquidity providers",
    eyebrow: "For LPs",
    accent: "#3dc486",
    title: PROTOCOL.roles[0].title,
    paragraphs: [PROTOCOL.roles[0].body, PROTOCOL.roles[1].body],
    ctas: [
      { text: "Explore DTFs", href: LINKS.APP.explore, primary: true },
      { text: "Beta guide", href: LINKS.SITE.beta },
    ],
  },
  {
    label: "DTF managers",
    eyebrow: "For managers",
    accent: "#80ffc7",
    title: PROTOCOL.roles[2].title,
    paragraphs: [PROTOCOL.roles[2].body],
    ctas: [
      { text: "Launch a DTF", href: LINKS.APP.dashboard, primary: true },
      { text: "Read the docs", href: LINKS.DOCS.home },
    ],
  },
  {
    label: "Developers",
    eyebrow: PROTOCOL.developers.sub,
    accent: "#6fd6e6",
    title: PROTOCOL.developers.heading,
    paragraphs: [],
    items: PROTOCOL.developers.items,
    ctas: [{ text: "Read the docs", href: LINKS.DOCS.home, primary: true }],
  },
];

const Cta = ({ text, href, primary }: Btn) => (
  <Letter3DButton
    href={href}
    text={text}
    external={/^https?:\/\//.test(href)}
    icon={primary ? "/images/hero/arrow-up-right-ink.svg" : "/images/nudge/arrow-up-right-dark.svg"}
    className={`${primary ? "bg-[#3dc486]" : "bg-white"} !flex-none`}
    textClassName={primary ? "text-[#0d0f0f]" : "text-[#0d0f0f] opacity-80"}
    sizeClassName="h-[48px] w-[190px]"
    iconClassName="size-[22px]"
  />
);

// LP / manager journey: the How it works scene, cycling through its steps.
function JourneyStage({ kind }: { kind: "lps" | "managers" }) {
  const steps = kind === "lps" ? 4 : 5;
  const [step, setStep] = useState(0);
  const [noGL, setNoGL] = useState(false);
  const reduce = useReducedMotion();
  return noGL ? null : (
    <HowItWorksStage kind={kind} step={step} play hold={!!reduce} onStepEnd={() => setStep((s) => (s + 1) % steps)} onFail={() => setNoGL(true)} />
  );
}

// Developers: an example feed of onchain records streaming in.
const FEED = [
  { k: "Deposit", v: "2,500 USDC", c: "#3dc486" },
  { k: "Shares minted", v: "2,306.41", c: "#80ffc7" },
  { k: "Rebalance", v: "ETH 33% → 35%", c: "#6fd6e6" },
  { k: "NAV update", v: "1.0842", c: "#c7ff6b" },
  { k: "Fee accrual", v: "Performance", c: "#c3a6ff" },
  { k: "Withdrawal", v: "Queued · settles in parts", c: "#ffd36b" },
];
function RecordFeed() {
  const reduce = useReducedMotion();
  const [head, setHead] = useState(3);
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setHead((h) => h + 1), 1600);
    return () => window.clearInterval(id);
  }, [reduce]);
  const rows = [0, 1, 2].map((o) => ({ n: head - o, ...FEED[(((head - o) % FEED.length) + FEED.length) % FEED.length] }));
  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-3 p-4 sm:p-6 [@container(max-height:230px)]:gap-2 [@container(max-height:230px)]:py-3">
      <div className="flex items-center justify-between text-[12px] uppercase tracking-[0.08em] text-white/50">
        <span className="flex items-center gap-2">
          <span className="live-dot text-[9px] text-[#3dc486]" aria-hidden>●</span> Onchain record
        </span>
        <span>Example feed</span>
      </div>
      <ul className="flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {rows.map((r, i) => (
            <motion.li
              key={r.n}
              layout
              initial={{ opacity: 0, y: -16, filter: "blur(6px)" }}
              animate={{ opacity: 1 - i * 0.25, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              // a short stage (the pinned desktop panel on smaller screens) shows two rows
              className={`flex items-center justify-between gap-4 rounded-[10px] border border-white/[0.07] bg-[#071a12]/80 px-4 py-[10px] font-mono text-[12px] sm:text-[14px] ${i === 2 ? "[@container(max-height:230px)]:hidden" : ""}`}
            >
              <span className="flex items-center gap-3 text-white/85">
                <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: r.c, boxShadow: `0 0 8px ${r.c}` }} />
                {r.k}
              </span>
              <span className="truncate text-right" style={{ color: r.c }}>
                {r.v}
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

function Stage({ index }: { index: number }) {
  return (
    <div
      className="radius-graphic relative size-full overflow-hidden [container-type:size]"
      style={{ background: "radial-gradient(ellipse 60% 75% at 50% 50%, #0a2a1e 0%, #06180f 55%, #04100b 100%)" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_80%_at_50%_50%,#000_10%,transparent_72%)] [-webkit-mask-image:radial-gradient(ellipse_70%_80%_at_50%_50%,#000_10%,transparent_72%)]"
        style={{
          backgroundImage: "linear-gradient(rgba(61,196,134,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(61,196,134,0.10) 1px, transparent 1px)",
          backgroundSize: "calc(100cqh / 12) calc(100cqh / 12)",
          backgroundPosition: "center",
        }}
      />
      {index === 0 && <JourneyStage kind="lps" />}
      {index === 1 && <JourneyStage kind="managers" />}
      {index === 2 && <RecordFeed />}
    </div>
  );
}

function Panel({ index, dir, desktop }: PanelArgs) {
  const { visual, zoom, line, textParent } = usePanelVariants(dir);
  const role = ROLES[index];
  return (
    <motion.article
      initial="initial"
      animate="enter"
      exit="exit"
      id={`roles-panel-${index}`}
      aria-labelledby={`role-${index}`}
      className="flex w-full flex-col gap-6 [grid-area:1/1] lg:h-full"
    >
      <motion.div
        variants={visual}
        // Desktop: fills the stage height left after the copy (the pinned section keeps 160px
        // padding above and below), between 150px and 412px.
        className={`relative w-full ${desktop ? "max-h-[412px] min-h-[150px] flex-1" : ""}`}
        style={desktop ? undefined : { aspectRatio: "32 / 25" }}
      >
        <motion.div variants={zoom} className="size-full">
          <Stage index={index} />
        </motion.div>
      </motion.div>
      <motion.div variants={textParent} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <motion.p variants={line} className="text-[14px] font-medium uppercase leading-[22px]" style={{ color: role.accent }}>
            {role.eyebrow}
          </motion.p>
          <motion.h3
            variants={line}
            id={`role-${index}`}
            className="text-[24px] font-semibold leading-[30px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal] lg:text-[28px] lg:leading-[34px]"
          >
            {role.title}
          </motion.h3>
        </div>
        {role.paragraphs.map((p) => (
          <motion.p key={p} variants={line} className="text-[16px] leading-[26px] text-white/80">
            {p}
          </motion.p>
        ))}
        {role.items && (
          <ul className="flex flex-col">
            {role.items.map((it) => (
              <motion.li key={it.title} variants={line} className="grid grid-cols-1 gap-1 border-t border-white/[0.1] py-3 last:pb-0 sm:grid-cols-[200px_minmax(0,1fr)] sm:gap-4">
                <span className="text-[16px] font-semibold leading-[26px] text-white">{it.title}</span>
                <span className="text-[16px] leading-[26px] text-white/80">{it.body}</span>
              </motion.li>
            ))}
          </ul>
        )}
        <motion.div variants={line} className="mt-1 flex flex-wrap gap-3">
          {role.ctas.map((c) => (
            <Cta key={c.text} {...c} />
          ))}
        </motion.div>
      </motion.div>
    </motion.article>
  );
}

export default function RolesShowcase() {
  return (
    <ScrollTabs
      id="roles"
      title="Three roles, one protocol."
      eyebrow="Who's involved"
      labels={ROLES.map((r) => r.label)}
      accents={ROLES.map((r) => r.accent)}
      panelMaxWidth={620}
      centered
      renderPanel={(a) => <Panel {...a} />}
    />
  );
}
