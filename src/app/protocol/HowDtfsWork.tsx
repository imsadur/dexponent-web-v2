"use client";

import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useSpring } from "framer-motion";
import { PROTOCOL } from "../../lib/content";
import { EASE, fadeUp, RevealHeading, SectionEyebrow } from "../../components/ui/SectionHeading";

// "How DTFs work": title block sticky on the left; on the right the four steps hang off a rail
// whose green fill follows the scroll. The step crossing the middle of the screen lights up
// (number filled green, card brightened with a green edge); the others rest at lower contrast.
// Sits on the green band (#071E14).

export default function HowDtfsWork() {
  const H = PROTOCOL.howItWorks;
  const n = H.items.length;
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 60%", "end 55%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  useMotionValueEvent(scrollYProgress, "change", (p) => setActive(Math.min(n - 1, Math.max(0, Math.floor(p * n + 0.15)))));

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
      <div className="lg:sticky lg:top-[140px] lg:self-start">
        <div className="flex flex-col gap-1">
          <SectionEyebrow mark={false}>{H.eyebrow}</SectionEyebrow>
          <RevealHeading lines={["Strategies", "expressed as code."]} />
        </div>
        <motion.p {...fadeUp(0.3)} className="mt-6 max-w-[440px] text-[16px] font-light leading-[26px] text-white/75 sm:text-[18px] sm:leading-[28px]">
          From a manager&apos;s configuration to the shares an LP holds: how a DTF is set up, tracked and valued.
        </motion.p>
        <motion.p {...fadeUp(0.4)} className="mt-8 hidden text-[14px] tabular-nums text-white/50 lg:block">
          <span className="text-white">{String(active + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")}
        </motion.p>
      </div>

      <ol ref={listRef} className="relative flex flex-col gap-5 pl-14 sm:pl-16">
        {/* Rail: faint track, green fill following the scroll */}
        <span aria-hidden className="absolute bottom-10 left-[19px] top-10 w-px bg-white/12 sm:left-[23px]" />
        <motion.span aria-hidden className="absolute bottom-10 left-[19px] top-10 w-px origin-top bg-[#3dc486] shadow-[0_0_10px_#3dc486] sm:left-[23px]" style={{ scaleY: fill }} />
        {H.items.map((item, i) => {
          const on = i === active, past = i < active;
          return (
            <motion.li
              key={item.title}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.05 * i }}
              className="relative"
            >
              {/* Node on the rail */}
              <span
                className={`absolute -left-14 top-7 flex size-10 items-center justify-center rounded-full border text-[13px] font-medium tabular-nums transition-all duration-500 sm:-left-16 sm:size-12 sm:text-[14px] ${
                  on
                    ? "border-[#3dc486] bg-[#3dc486] text-[#04100b] shadow-[0_0_0_6px_rgba(61,196,134,0.15)]"
                    : past
                      ? "border-[#3dc486]/60 bg-[#071e14] text-[#3dc486]"
                      : "border-white/15 bg-[#071e14] text-white/50"
                }`}
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div
                className={`rounded-[16px] border p-6 transition-[background-color,border-color,opacity] duration-500 sm:p-8 ${
                  on ? "border-[#3dc486]/30 bg-[#0b2a1c] opacity-100" : "border-white/[0.06] bg-[#0b2a1c]/50 opacity-60"
                }`}
              >
                <div className="flex flex-col gap-2">
                  <h3 className="text-[22px] font-semibold leading-[28px] tracking-normal text-white [font-family:inherit] [font-variation-settings:normal] lg:text-[26px] lg:leading-[32px]">
                    {item.title}
                  </h3>
                  <p className="text-[16px] font-light leading-[26px] text-white/80 lg:text-[17px] lg:leading-[28px]">{item.body}</p>
                </div>
              </div>
            </motion.li>
          );
        })}
      </ol>
    </div>
  );
}
